<?php

namespace Kubio\Core\StyleManager;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * An element's own CSS (Advanced → "Additional CSS"), kept in the block as `kubio.css` = { "<element>": "<rules>" } and
 * drawn inside the element's own selector, the one Kubio's own rules for that element use with this instance's class
 * (StyleRender::customCss), after every rule Kubio prints (StyleManager::render), so it wins over them; `&:hover`,
 * `& svg` and `@media` written inside reach that instance only (CSS nesting).
 *
 * WordPress's rules for custom CSS are followed (wp-includes/block-supports/custom-css.php, the global styles' REST
 * validation):
 * - only a user who can `edit_css` (unfiltered_html: on a multisite, super admins only) may write it: content saved by
 *   anyone else loses every block's custom CSS before kses runs, and so does imported content when WordPress asks for
 *   filtered imports (`force_filtered_html_on_import`);
 * - CSS holding markup (`<tag`, `</tag`), or ending in the start of a tag (`<`, `</`: joined with the next styles it
 *   could close the STYLE element, WP_REST_Global_Styles_Controller::validate_custom_css()), is never printed;
 * - the editor offers the field only with the `canEditCSS` setting.
 * And one of ours: an element's CSS must balance its braces, so its rules can't leave the element's selector.
 *
 * Kubio's global "Additional CSS" (global data `additional_css`) follows the rules of the Site Editor's custom CSS
 * (`styles.css` of the global styles): only a user who can `edit_css` may change it (a save by anyone else keeps the
 * CSS that was there, as WP_Theme_JSON::remove_insecure_properties() drops it), CSS with markup is refused on every
 * save (REST: an error, as WordPress's; any other save keeps the CSS that was there) and never printed.
 */
class CustomCss {
	const KEY = 'css';

	/** WordPress's test for markup in CSS (block supports, global styles). */
	const MARKUP = '#</?\w+#';

	/** CSS ending in the start of a tag (`<`, `</`): the rest of a `</style` could come from the next styles. */
	const PARTIAL_TAG = '#</?\s*$#';

	public static function register() {
		add_action( 'init', array( __CLASS__, 'ksesInit' ), 20 );
		add_action( 'set_current_user', array( __CLASS__, 'ksesInit' ) );
		add_filter( 'force_filtered_html_on_import', array( __CLASS__, 'filteredImport' ), 999 );
		add_filter( 'wp_insert_post_data', array( __CLASS__, 'keepGlobalCss' ), 9, 2 );
		add_action(
			'init',
			function () {
				if ( function_exists( 'kubio_global_data_post_type' ) ) {
					add_filter( 'rest_pre_insert_' . kubio_global_data_post_type(), array( __CLASS__, 'refuseGlobalMarkup' ) );
				}
			},
			20
		);
	}

	/**
	 * The CSS to print, or '' when it can't be: markup in it, or (for an element's, `$scoped`) braces that don't balance.
	 *
	 * @param mixed $css
	 * @param bool  $scoped
	 * @return string
	 */
	public static function clean( $css, $scoped = true ) {
		if ( ! is_string( $css ) ) {
			return '';
		}
		$css = trim( $css );
		if ( '' === $css || self::hasMarkup( $css ) ) {
			return '';
		}
		if ( $scoped && ! self::balanced( $css ) ) {
			return '';
		}
		return self::expandDevices( $css );
	}

	/**
	 * Whether the CSS holds markup or ends in the start of a tag: WordPress refuses such custom CSS.
	 *
	 * @param mixed $css
	 * @return bool
	 */
	public static function hasMarkup( $css ) {
		return is_string( $css ) && ( preg_match( self::MARKUP, $css ) || preg_match( self::PARTIAL_TAG, $css ) );
	}

	/**
	 * `@tablet { … }`, `@mobile { … }` and `@desktop { … }` as Kubio's own media queries (types.json medias): tablet and
	 * mobile their queries, desktop what is above the tablet's max width. Twin of expandDeviceQueries in utils/custom-css.js.
	 *
	 * @param string $css
	 * @return string
	 */
	public static function expandDevices( $css ) {
		$medias  = \Kubio\Config::mediasById();
		$tablet  = isset( $medias['tablet']['query'] ) ? $medias['tablet']['query'] : '';
		$queries = array(
			'tablet'  => $tablet,
			'mobile'  => isset( $medias['mobile']['query'] ) ? $medias['mobile']['query'] : '',
			'desktop' => preg_match( '#max-width:\s*(\d+)px#', $tablet, $max ) ? '@media (min-width: ' . ( intval( $max[1] ) + 1 ) . 'px)' : '',
		);
		return preg_replace_callback(
			'#@(desktop|tablet|mobile)(?=\s*\{)#',
			function ( $match ) use ( $queries ) {
				return $queries[ $match[1] ] ? $queries[ $match[1] ] : $match[0];
			},
			$css
		);
	}

	/** Braces balance and never close more than they opened (comments and strings aside). */
	public static function balanced( $css ) {
		$depth = 0;
		$len   = strlen( $css );
		for ( $i = 0; $i < $len; $i++ ) {
			$c = $css[ $i ];
			if ( '/' === $c && $i + 1 < $len && '*' === $css[ $i + 1 ] ) {
				$end = strpos( $css, '*/', $i + 2 );
				if ( false === $end ) {
					return false;
				}
				$i = $end + 1;
				continue;
			}
			if ( '"' === $c || "'" === $c ) {
				for ( $i++; $i < $len && $css[ $i ] !== $c; $i++ ) {
					if ( '\\' === $css[ $i ] ) {
						$i++;
					}
				}
				if ( $i >= $len ) {
					return false;
				}
				continue;
			}
			if ( '{' === $c ) {
				$depth++;
			} elseif ( '}' === $c && --$depth < 0 ) {
				return false;
			}
		}
		return 0 === $depth;
	}

	/** Strips custom CSS from saved content unless the user can edit CSS (WordPress does the same for `style.css`). */
	public static function ksesInit() {
		self::removeFilters();
		if ( ! current_user_can( 'edit_css' ) ) {
			self::addFilters();
		}
	}

	public static function filteredImport( $arg ) {
		if ( $arg ) {
			self::addFilters();
		}
		return $arg;
	}

	// Priority 8: before wp_filter_global_styles_post (9) and wp_filter_post_kses (10), as WordPress's own.
	private static function addFilters() {
		add_filter( 'content_save_pre', array( __CLASS__, 'strip' ), 8 );
		add_filter( 'content_filtered_save_pre', array( __CLASS__, 'strip' ), 8 );
	}

	private static function removeFilters() {
		remove_filter( 'content_save_pre', array( __CLASS__, 'strip' ), 8 );
		remove_filter( 'content_filtered_save_pre', array( __CLASS__, 'strip' ), 8 );
	}

	/**
	 * Every block's `kubio.css` taken out of post content (slashed, as content_save_pre gets it). Only the attributes'
	 * JSON of the blocks holding it is rewritten, as wp_strip_custom_css_from_blocks() does.
	 *
	 * @param string $content
	 * @return string
	 */
	public static function strip( $content ) {
		if ( ! is_string( $content ) || false === strpos( $content, 'css' ) || ! has_blocks( $content ) ) {
			return $content;
		}

		$unslashed        = stripslashes( $content );
		$parser           = new \WP_Block_Parser();
		$parser->document = $unslashed;
		$parser->offset   = 0;
		$end              = strlen( $unslashed );
		$replacements     = array();

		while ( $parser->offset < $end ) {
			$next_token = $parser->next_token();
			if ( 'no-more-tokens' === $next_token[0] ) {
				break;
			}
			list( $token_type, , $attrs, $start_offset, $token_length ) = $next_token;
			$parser->offset = $start_offset + $token_length;
			if ( ( 'block-opener' !== $token_type && 'void-block' !== $token_type ) || ! isset( $attrs['kubio'][ self::KEY ] ) ) {
				continue;
			}
			unset( $attrs['kubio'][ self::KEY ] );

			$token_string   = substr( $unslashed, $start_offset, $token_length );
			$json_rel_start = strcspn( $token_string, '{' );
			$json_rel_end   = strrpos( $token_string, '}' );
			$replacements[] = array( $start_offset + $json_rel_start, $json_rel_end - $json_rel_start + 1, serialize_block_attributes( $attrs ) );
		}

		if ( ! $replacements ) {
			return $content;
		}

		$result = '';
		$was_at = 0;
		foreach ( $replacements as list( $offset, $length, $json ) ) {
			$result .= substr( $unslashed, $was_at, $offset - $was_at ) . $json;
			$was_at  = $offset + $length;
		}
		$result .= substr( $unslashed, $was_at );

		return addslashes( $result );
	}

	/**
	 * Kubio's global "Additional CSS" saved through the REST API with markup in it is refused, as WordPress refuses it in
	 * the global styles' CSS ("Markup is not allowed in CSS.").
	 *
	 * @param \stdClass|\WP_Error $post
	 * @return \stdClass|\WP_Error
	 */
	public static function refuseGlobalMarkup( $post ) {
		if ( is_wp_error( $post ) || ! isset( $post->post_content ) ) {
			return $post;
		}
		$data = json_decode( wp_unslash( $post->post_content ), true );
		$css  = is_array( $data ) ? ( $data['additional_css'] ?? '' ) : '';
		if ( self::hasMarkup( $css ) ) {
			return new \WP_Error( 'rest_custom_css_illegal_markup', __( 'Markup is not allowed in CSS.', 'kubio' ), array( 'status' => 400 ) );
		}
		return $post;
	}

	/**
	 * Kubio's global "Additional CSS": a save by a user who can't edit CSS, or with markup in the CSS, keeps the CSS that
	 * was there.
	 *
	 * @param array $data    Slashed post data about to be saved.
	 * @param array $postarr
	 * @return array
	 */
	public static function keepGlobalCss( $data, $postarr ) {
		if ( ! function_exists( 'kubio_global_data_post_type' ) || ( $data['post_type'] ?? '' ) !== kubio_global_data_post_type() ) {
			return $data;
		}
		$next = json_decode( wp_unslash( $data['post_content'] ?? '' ), true );
		if ( ! is_array( $next ) ) {
			return $data;
		}
		if ( current_user_can( 'edit_css' ) && ! self::hasMarkup( $next['additional_css'] ?? null ) ) {
			return $data;
		}
		$post   = ! empty( $postarr['ID'] ) ? get_post( $postarr['ID'] ) : null;
		$prev   = $post ? json_decode( $post->post_content, true ) : null;
		$before = is_array( $prev ) && isset( $prev['additional_css'] ) ? $prev['additional_css'] : null;
		$after  = $next['additional_css'] ?? null;
		if ( $after === $before ) {
			return $data;
		}
		if ( null === $before ) {
			unset( $next['additional_css'] );
		} else {
			$next['additional_css'] = $before;
		}
		$data['post_content'] = wp_slash( wp_json_encode( $next ) );
		return $data;
	}
}
