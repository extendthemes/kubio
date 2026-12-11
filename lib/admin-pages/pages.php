<?php

use Kubio\Core\Arr;
use Kubio\Core\StyleManager\Utils;
use Kubio\Core\Utils as CoreUtils;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_print_admin_page_header( $subtitle = null, $tabs = array(), $options = array() ) {

	$action_params = Arr::get( $options, 'action_params', array() );

	// phpcs:ignore WordPress.Security.NonceVerification.Recommended
	$current_tab = sanitize_key( Arr::get( $_REQUEST, 'tab', 'get-started' ) );

	if ( ! isset( $tabs[ $current_tab ] ) && count( $tabs ) > 0 ) {
		$current_tab = array_keys( $tabs )[0];
	}

	$base_url = add_query_arg( 'page', 'kubio-get-started', admin_url( 'admin.php' ) );

	?>
	<div class="kubio-admin-page-header">
		<div class="limited-width">

			<div class="kubio-admin-row">
				<div class="kubio-admin-col-1 no-gap">

					<h1 class="kubio-admin-page-header-title">
						<?php echo wp_kses_post( file_get_contents( kubio_admin_assets_path() . '/kubio-logo.svg' ) ); ?>
					</h1>

					<div class="kubio-admin-row kubio-admin-row-items-end">
						<?php if ( $subtitle ) : ?>
							<div class="kubio-admin-page-header-subtitle">
								<?php echo wp_kses_post( $subtitle ); ?>
							</div>
						<?php endif; ?>
					</div>

				</div>

				<div class="kubio-admin-col justify-content-end">
					<div class="kubio-admin-page-header-start-editing">
						<?php if ( CoreUtils::isTryOnlineEnabled() ) : ?>
							<a target="_blank" href="<?php echo esc_url( Arr::get( kubio_get_site_urls(), 'theme_try_online' ) ); ?>"
							class="button button-hero button-try-online">
							<?php esc_html_e( 'Try PRO Online', 'kubio' ); ?>
						</a>
						<?php endif; ?>
						<a href="<?php echo esc_url( add_query_arg( 'page', 'kubio', admin_url( 'admin.php' ) ) ); ?>"
							class="button button-hero button-primary">
							<?php esc_html_e( 'Start editing', 'kubio' ); ?>
						</a>
					</div>
				</div>

			</div>


		</div>
	</div>
	<?php if ( $tabs ) : ?>
		<div class="kubio-admin-page-tabs">

			<div class="kubio-admin-row limited-width">
				<ul class="">
					<?php
					foreach ( $tabs as $tab_slug => $tab_data ) :

						if ( $tab_data['type'] === 'hidden' ) {
							continue;
						}

						$class_add = ( $current_tab === $tab_slug ? 'active' : '' );
						if ( isset( $tab_data['class'] ) ) {
							if ( ! is_array( $tab_data['class'] ) ) {
								$tab_data['class'] = array( $tab_data['class'] );
							}

							$classes   = array_merge( array( $class_add ), $tab_data['class'] );
							$class_add = implode( ' ', $classes );
						}
						?>
						<li class="<?php echo esc_attr( $class_add ); ?>">
							<?php if ( in_array( $tab_data['type'], array( 'page', 'core_page' ), true ) ) : ?>
								<a href="<?php echo esc_url( add_query_arg( 'tab', $tab_slug, $base_url ) ); ?>">
									<?php echo esc_html( $tab_data['label'] ); ?>
								</a>
							<?php elseif ( $tab_data['type'] === 'link' ) : ?>

								<a href="<?php echo esc_url( $tab_data['href'] ); ?>" class="link-tab">
								<?php echo esc_html( $tab_data['label'] ); ?>
								</a>

							<?php endif; ?>

						</li>
					<?php endforeach; ?>
				</ul>
			</div>

		</div>
	<?php endif; ?>


	<?php do_action( 'kubio/welcome-page/after-header', $action_params ); ?>
	<?php
}

function kubio_print_admin_page_start() {
	?>
	<div class="wrap">
		<div id="kubio-admin-page">
	<?php
}

function kubio_print_admin_page_end() {
	?>
		</div>
	</div>
	<?php
}

function kubio_admin_assets_path() {
	return KUBIO_ROOT_DIR . '/static/admin-pages/';
}


function kubio_admin_page_class( $page_name, $extra_classes = array(), $echo = true ) {
	$classes = array_merge(
		array( "kubio-admin-page--{$page_name}" ),
		$extra_classes
	);

	$classes = implode( ' ', $classes );

	if ( $echo ) {
		echo esc_attr( $classes );
	} else {
		return $classes;
	}
}

function kubio_admin_page_component_class( $component, $extra_classes = array(), $echo = true ) {
	$classes = array_merge(
		array( "kubio-admin-page-component--{$component}" ),
		$extra_classes
	);

	$classes = implode( ' ', $classes );

	if ( $echo ) {
		echo esc_attr( $classes );
	} else {
		return $classes;
	}
}

function kubio_print_continous_loading_bar( $hidden = false ) {
	?>
	<div class="kubio-progress-bar <?php echo( $hidden ? 'hidden' : '' ); ?>">
		<div class="kubio-progress-bar-value"></div>
	</div>
	<?php
}


add_action(
	'admin_enqueue_scripts',
	function () {
		$screen = get_current_screen();
		global $post;
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		$action          = $screen->action ? $screen->action : Arr::get( $_REQUEST, 'action', '' );
		$is_block_editor = $screen->is_block_editor || ( ! empty( $action ) && $post && use_block_editor_for_post( $post ) );
		$is_block_editor = $is_block_editor || did_filter( 'block_editor_settings_all' );

		if ( $is_block_editor ) {
			return;
		}

		// the style and the script only on Kubio's own admin pages ( get started, starter sites, AI, demo import ),
		// never on WordPress' own screens. The script depends on most of the Kubio bundles ( ai, block-library,
		// controls... ), close to 2 MB. The PRO license notice enqueues the style itself where it shows ( ActivationForm )
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended -- only read to tell Kubio's own admin pages apart
		$admin_page = sanitize_key( wp_unslash( Arr::get( $_GET, 'page', '' ) ) );
		if ( ! str_starts_with( $admin_page, 'kubio' ) ) {
			return;
		}

		wp_enqueue_style( 'kubio-admin-area' );
		wp_enqueue_script( 'kubio-admin-area' );

		// what the stylesheet needs from PHP: the user's admin color scheme ( --kubio-admin-page-color-N, as r, g, b ),
		// the admin pages assets root and the website starter background ( #kubio-website-starter is only on that tab )
		global $_wp_admin_css_colors;
		$color_scheme = get_user_option( 'admin_color', get_current_user_id() );
		$colors       = Arr::get( (array) Arr::get( (array) $_wp_admin_css_colors, (string) $color_scheme, array() ), 'colors', array() );
		$color_vars   = '';
		foreach ( (array) $colors as $index => $color ) {
			$color_vars .= sprintf( '--kubio-admin-page-color-%d: %s;', $index + 1, esc_html( Utils::hex2rgba( $color, false, true ) ) );
		}

		wp_add_inline_style(
			'kubio-admin-area',
			sprintf(
				':root { %1$s --kubio-admin-pages-assets-root-url: %2$s; } #kubio-website-starter { background-image: url("%3$s"); }',
				$color_vars,
				esc_url( kubio_url( '/static/admin-pages' ) ),
				esc_url( KUBIO_ROOT_URL . '/static/admin-assets/bg-dark.png' )
			)
		);
	},
	PHP_INT_MAX
);

require __DIR__ . '/kubio-get-started.php';
