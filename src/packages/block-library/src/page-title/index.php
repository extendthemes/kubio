<?php

namespace Kubio\Blocks;

use Kubio\Core\Blocks\BlockBase;
use Kubio\Core\Registry;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class PageTitleBlock extends BlockBase {


	const CONTAINER = 'container';


	static function getTitle( $json = false, $titles = array() ) {
		// translators: %s - year month or day
		$posts_from = __( 'Posts from %s', 'kubio' );
			$titles = array_merge(
				array(
					'normalPage'        => '{TITLE}',
					// translators: %s - search term
					'normalResultsPage' => sprintf( __( 'Search results for: %s', 'kubio' ), '{TITLE}' ),
					'errorPage'         => __( 'Sorry! Page Not Found!', 'kubio' ),
					'singlePost'        => '{TITLE}',
					// translators: %s - category
					'categoryArchive'   => sprintf( __( 'Posts in %s', 'kubio' ), '{TITLE}' ),
					// translators: %s - author
					'authorArchive'     => sprintf( __( 'Posts by %s', 'kubio' ), '{TITLE}' ),
					// translators: %s - tag
					'tagArchive'        => sprintf( __( 'Posts about %s', 'kubio' ), '{TITLE}' ),

					'yearArchive'       => sprintf( $posts_from, '{TITLE}' ),
					'monthArchive'      => sprintf( $posts_from, '{TITLE}' ),
					'dayArchive'        => sprintf( $posts_from, '{TITLE}' ),
				),
				$titles
			);

		ob_start();
		$final_title = '';
		$title_type  = '';
		$title       = '';

		if ( is_404() ) {
			$title_type  = 'errorPage';
			$final_title = $titles['errorPage'];
		} elseif ( is_search() ) {
			$title      = get_search_query();
			$title_type = 'normalResultsPage';
		} elseif ( is_home() ) {
			$title      = __( 'Blog', 'kubio' );
			$title_type = 'normalPage';

		} elseif ( is_front_page() ) {
			$title      = get_bloginfo( 'name' );
			$title_type = 'normalPage';
		} elseif ( is_archive() ) {
			if ( is_post_type_archive() ) {
				$title = post_type_archive_title( '', false );
			} else {
				if ( is_category() ) {
					/* translators: Category archive title. 1: Category name */
					$title      = single_cat_title( '', false );
					$title_type = 'categoryArchive';
				} elseif ( is_tag() ) {
					/* translators: Tag archive title. 1: Tag name */
					$title      = single_tag_title( '', false );
					$title_type = 'tagArchive';
				} elseif ( is_author() ) {
					/* translators: Author archive title. 1: Author name */
					$title      = '<span class="vcard">' . get_the_author() . '</span>';
					$title_type = 'authorArchive';
				} elseif ( is_year() ) {
					/* translators: Yearly archive title. 1: Year */
					$title      = get_the_date( _x( 'Y', 'yearly archives date format', 'kubio' ) );
					$title_type = 'yearArchive';
				} elseif ( is_month() ) {
					/* translators: Monthly archive title. 1: Month name and year */
					$title      = get_the_date( _x( 'F Y', 'monthly archives date format', 'kubio' ) );
					$title_type = 'monthArchive';
				} elseif ( is_day() ) {
					/* translators: Daily archive title. 1: Date */
					$title      = get_the_date( _x( 'F j, Y', 'daily archives date format', 'kubio' ) );
					$title_type = 'dayArchive';
				} elseif ( is_tax( 'post_format' ) ) {
					if ( is_tax( 'post_format', 'post-format-aside' ) ) {
						$title = _x( 'Asides', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-gallery', 'kubio' ) ) {
						$title = _x( 'Galleries', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-image', 'kubio' ) ) {
						$title = _x( 'Images', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-video', 'kubio' ) ) {
						$title = _x( 'Videos', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-quote', 'kubio' ) ) {
						$title = _x( 'Quotes', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-link', 'kubio' ) ) {
						$title = _x( 'Links', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-status', 'kubio' ) ) {
						$title = _x( 'Statuses', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-audio', 'kubio' ) ) {
						$title = _x( 'Audio', 'post format archive title', 'kubio' );
					} elseif ( is_tax( 'post_format', 'post-format-chat' ) ) {
						$title = _x( 'Chats', 'post format archive title', 'kubio' );
					}
				} elseif ( is_post_type_archive() ) {
					/* translators: Post type archive title. 1: Post type name */
					$title = sprintf( __( 'Archives: %s', 'kubio' ), post_type_archive_title( '', false ) );
				} elseif ( is_tax() ) {
					$tax = get_taxonomy( get_queried_object()->taxonomy );
					/* translators: Taxonomy term archive title. 1: Taxonomy singular name, 2: Current taxonomy term */
					$title = sprintf( __( '%1$s: %2$s', 'kubio' ), $tax->labels->singular_name, single_term_title( '', false ) );
				} else {
					$title = __( 'Archives', 'kubio' );
				}
			}
		} elseif ( is_single() ) {
			$title = get_bloginfo( 'name' );

			global $post;
			if ( $post ) {
				// apply core filter
				// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound -- core filter
				$title = apply_filters( 'single_post_title', $post->post_title, $post );
			}
			$title_type = 'singlePost';
		} else {
			$title      = get_the_title();
			$title_type = 'normalPage';
		}

		$final_title = $title_type ? str_replace( '{TITLE}', $title, kubio_wpml_get_translated_string( $titles[ $title_type ] ) ) : $title;

		$content = ob_get_clean();

		if ( $json ) {
			return array(
				'type'     => $title_type,
				'title'    => $title,
				'computed' => $final_title,
			);
		}

		$result = $content ? $content : $final_title;
		return wp_kses_post( $result );
	}


	public function mapPropsToElements() {
		$headingType = esc_attr(
			$this->getProp( 'level' ) ?
			$this->getProp( 'level' ) :
			$this->getAttribute( 'tag' )
		);

		return array(
			self::CONTAINER => array(
				'innerHTML' => $this->getTitle( false, $this->getAttribute( 'templates' ) ),
				'tag'       => $headingType,
			),
		);
	}
}

Registry::registerBlock( __DIR__, PageTitleBlock::class );
