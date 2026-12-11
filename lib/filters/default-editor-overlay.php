<?php

use Kubio\Core\Arr;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( is_admin() ) {
	add_filter( 'the_editor', 'kubio_maintainable_page_editor' );
	add_filter( 'use_block_editor_for_post', 'kubio_choose_editor', 100, 2 );
	add_action( 'edit_form_after_title', 'kubio_maintainable_page_editor_blog', 100 );
	add_action( 'enqueue_block_editor_assets', 'kubio_keep_default_editor_url_arg' );
	add_action( 'admin_enqueue_scripts', 'kubio_enqueue_classic_editor_overlay_style' );
}

/**
 * The style of the "Design this page with Kubio" box that replaces the classic editor of a page
 * ( kubio_maintainable_page_editor ): only on the classic edit screen of a page.
 */
function kubio_enqueue_classic_editor_overlay_style() {
	$screen = get_current_screen();
	if ( ! $screen || 'post' !== $screen->base || 'page' !== $screen->post_type || $screen->is_block_editor() ) {
		return;
	}

	// no file: a handle only to carry the inline style
	wp_register_style( 'kubio-classic-editor-overlay', false, array(), KUBIO_VERSION );
	wp_enqueue_style( 'kubio-classic-editor-overlay' );
	wp_add_inline_style( 'kubio-classic-editor-overlay', kubio_classic_editor_overlay_css() );
}

function kubio_classic_editor_overlay_css() {
	return '
div#wp-content-editor-container {
	position: relative;
}

div#wp-content-editor-container textarea {
	max-height: 500px;
	height: 500px;
}

div#wp-content-editor-tools {
	display: none;
}

table#post-status-info {
	display: none;
}

.kubio-classic-editor-overlay {
	position: absolute;
	top: 0;
	right: 0;
	bottom: 0;
	left: 0;
	width: 100%;
	height: 100%;
	box-sizing: border-box;
	background: #f5f5f8;
	border: 1px solid #e6e6ec;
	border-radius: 12px;
	display: flex;
	align-items: center;
	justify-content: center;
}

.kubio-classic-editor-overlay.kubio-blog-page {
	position: relative;
	min-height: 300px;
}

div#wp-content-wrap {
	margin-top: 1rem;
	margin-bottom: 1rem;
	min-height: 300px;
}

.kubio-classic-editor-overlay .middle-align {
	max-width: 600px;
	padding: 32px 24px;
	text-align: center;
}

/* #poststuff h2 is more specific than a class */
.kubio-classic-editor-overlay .kubio-classic-editor-overlay__title,
#poststuff .kubio-classic-editor-overlay .kubio-classic-editor-overlay__title {
	margin: 0 0 8px;
	padding: 0;
	color: #1e1e1e;
	font-size: 20px;
	font-weight: 600;
	line-height: 1.3;
}

.kubio-classic-editor-overlay .kubio-classic-editor-overlay__text {
	margin: 0 0 24px;
	color: #8c8f94;
	font-size: 13px;
	line-height: 1.6;
}


.kubio-classic-editor-overlay i.dashicons.dashicons-edit {
	font-size: 1.8em;
	width: auto;
	margin-right: 2px;
	vertical-align: middle;
	height: 30px;
}

.kubio-classic-editor-overlay .button.button-link,
.kubio-classic-editor-overlay .button.button-link:hover,
.kubio-classic-editor-overlay .button.button-link:focus {
	background: transparent;
}

.kubio-classic-editor-overlay svg {
	width: 16px;
	height: 16px;
	display: inline-block;
	fill: #ffffff;
}

/* the kubio soft look: the kubio purple rounded button and a quiet link under it */
.kubio-classic-editor-overlay .button-primary {
	display: inline-flex;
	align-items: center;
	gap: 8px;
	border: none;
	border-radius: 8px;
	background: #5246f1;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
	font-weight: 500;
}

.kubio-classic-editor-overlay .button-primary:hover,
.kubio-classic-editor-overlay .button-primary:focus {
	background: #3f31ef;
}

.kubio-classic-editor-overlay .button-primary:focus {
	box-shadow: 0 0 0 2px #ffffff, 0 0 0 4px #5246f1;
}

.kubio-edit-with-default-wrapper {
	margin-top: 12px;
}

/* the "Edit with default editor" link under the Kubio button: a quiet gray link, the admin color on hover */
.kubio-edit-with-default-wrapper .button,
.kubio-edit-with-default-wrapper .button:focus,
.kubio-edit-with-default-wrapper .button:hover,
.kubio-edit-with-default-wrapper .button:active {
	border: none;
	box-shadow: none !important;
}

.kubio-edit-with-default-wrapper:not(#extra-1) .button-link {
	color: #50575e;
	text-decoration: none;
}

.kubio-edit-with-default-wrapper:not(#extra-1) .button-link:hover,
.kubio-edit-with-default-wrapper:not(#extra-1) .button-link:focus {
	color: var(--wp-admin-theme-color);
	text-decoration: underline;
}
';
}

/**
 * The block editor rewrites the url to post.php?post=X&action=edit when it loads ( BrowserURL in edit-post ), which
 * drops kubio-edit=default-editor, so a reload shows the "Edit with Kubio" overlay again. Keep the arg on the urls the
 * editor writes.
 */
function kubio_keep_default_editor_url_arg() {
	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	if ( Arr::get( $_REQUEST, 'kubio-edit' ) !== 'default-editor' ) {
		return;
	}

	wp_add_inline_script(
		'wp-edit-post',
		'( function() {
			var replaceState = window.history.replaceState;
			window.history.replaceState = function( state, title, url ) {
				if ( typeof url === "string" && url.indexOf( "post.php" ) !== -1 && url.indexOf( "kubio-edit=" ) === -1 ) {
					url += ( url.indexOf( "?" ) === -1 ? "?" : "&" ) + "kubio-edit=default-editor";
				}
				return replaceState.call( window.history, state, title, url );
			};
		} )();',
		'before'
	);
}

function kubio_choose_editor( $use_block_editor, $post ) {

	if ( $use_block_editor && $post && $post->post_type === 'page' && ! in_array( $post->post_status, array( 'draft', 'auto-draft' ) ) ) {
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		if ( Arr::get( $_REQUEST, 'kubio-edit' ) !== 'default-editor' ) {
			return false;
		}
	}

	return $use_block_editor;
}

function kubio_maintainable_page_editor_blog() {
	global $post;
	if ( ! $post ) {
		return;
	}
	if ( (int) get_option( 'page_for_posts' ) === $post->ID && empty( $post->post_content ) ) {
		kubio_maintainable_page_editor( '', true );
	}
}

function kubio_maintainable_page_editor( $editor = '', $skip_default_editor = false ) {
	global $post;

	if ( ! $post ) {
		return $editor;
	}

	$is_blog_page = (int) get_option( 'page_for_posts' ) === $post->ID && empty( $post->post_content );

	$edit_with_default_url = add_query_arg(
		array(
			'post'       => $post->ID,
			'action'     => 'edit',
			'kubio-edit' => 'default-editor',
		),
		admin_url( 'post.php' )
	);

	if ( empty( $post ) ) {
		return $editor;
	}

	if ( ! property_exists( $post, 'post_type' ) || ( property_exists( $post, 'post_type' ) && 'page' !== $post->post_type ) ) {
		return $editor;
	}
	?>
	<div class="kubio-classic-editor-overlay <?php echo ( $is_blog_page ? 'kubio-blog-page' : '' ); ?>">
		<div class="middle-align">
			<h2 class="kubio-classic-editor-overlay__title"><?php esc_html_e( 'Design this page with Kubio', 'kubio' ); ?></h2>
			<p class="kubio-classic-editor-overlay__text"><?php esc_html_e( 'See the page as it looks on your site while you edit it: drag and drop sections, style anything in a click and speed up your design time with Kubio AI. No code needed.', 'kubio' ); ?></p>
			<div>
				<?php
				$kubio_edit_url = add_query_arg(
					array(
						'page'     => 'kubio',
						'postId'   => kubio_wpml_get_original_language_post_id( $post->ID, $post->post_type ),
						'postType' => get_post_type( $post->ID ),
					),
					admin_url( 'admin.php' )
				);
				?>
				<a href="<?php echo esc_url( $kubio_edit_url ); ?>" class="button button-hero button-primary kubio-overlay-edit-with-kubio">
					<?php kubio_print_logo_svg(); ?>
					<?php esc_html_e( 'Edit with Kubio', 'kubio' ); ?>
				</a>
			</div>
			<?php if ( ! $skip_default_editor ) : ?>
				<div class="kubio-edit-with-default-wrapper">
					<a class="button button-link" href="<?php echo esc_url( $edit_with_default_url ); ?>"><?php esc_html_e( 'Edit with default editor', 'kubio' ); ?></a>
				</div>
			<?php endif; ?>
		</div>
	</div>
	<?php
}
