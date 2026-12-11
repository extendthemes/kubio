<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

function kubio_admin_page_get_connect_options() {
	return array(
		array(
			'description' => __( 'Kubio Website', 'kubio' ),
			'icon'        => KUBIO_LOGO_SVG,
			'link'        => kubio_get_site_url_for( 'homepage', array( 'source' => 'get-started' ) ),
		),
		array(
			'description' => __( 'Kubio Documentation', 'kubio' ),
			'icon'        => KUBIO_LOGO_SVG,
			'link'        => kubio_get_site_url_for( 'documentation', array( 'source' => 'get-started' ) ),
		),
		array(
			'description' => __( 'Talk to support', 'kubio' ),
			'icon-file'   => 'email.svg',
			'link'        => kubio_get_site_url_for( 'contact', array( 'source' => 'get-started' ) ),
		),
		array(
			'description' => __( 'Connect with us', 'kubio' ),
			'icon-file'   => 'facebook.svg',
			'link'        => kubio_get_site_url_for( 'facebook' ),
		),
	);
}

?>

<div class="tab-page">

	<div class="get-started-with-kubio limited-width">

		<?php
		do_action( 'kubio/admin-page/before-get-started' );
		?>

		<div class="kubio-admin-page-section kubio-get-started-section-1">
			<div class="get-started-demo">
				<div class="demo-title">
					<?php esc_html_e( 'Check out our 2 min getting started video', 'kubio' ); ?>
				</div>
				<div class="kubio-demo-video">
					<div class="kubio-demo-video-wrapper">
						<?php // a link to the video: the player loads from Vimeo only when it is clicked ( admin-pages/index.js ) ?>
						<a class="kubio-demo-video-link" href="https://vimeo.com/655007132" target="_blank" rel="noopener noreferrer" data-kubio-video-embed="<?php echo esc_url( 'https://player.vimeo.com/video/655007132?h=d0d9a5f8a3&title=0&byline=0&portrait=0&autoplay=1' ); ?>">
							<span class="kubio-demo-video-link__play" aria-hidden="true"></span>
							<span class="kubio-demo-video-link__label"><?php esc_html_e( 'Play the video (Vimeo)', 'kubio' ); ?></span>
						</a>
					</div>
				</div>
			</div>
		</div>

		<div class="kubio-admin-page-section kubio-get-started-section-2">



			<div class="get-started-connect">

				<div class="connect-title">
					<?php esc_html_e( 'Connect with us', 'kubio' ); ?>
				</div>

				<div class="connect-body">
					<ul class="body-items">
						<?php foreach ( kubio_admin_page_get_connect_options() as $kubio_admin_page_resource ) : ?>
							<li>
								<div class="item-icon">
									<?php
									$kubio_admin_page_icon = false;
									if ( isset( $kubio_admin_page_resource['icon'] ) ) {
										$kubio_admin_page_icon = $kubio_admin_page_resource['icon'];
									}
									if ( isset( $kubio_admin_page_resource['icon-file'] ) ) {
										$kubio_admin_page_icon_file = kubio_admin_assets_path() . sanitize_file_name( $kubio_admin_page_resource['icon-file'] );
										$kubio_admin_page_icon      = file_exists( $kubio_admin_page_icon_file ) ? file_get_contents( $kubio_admin_page_icon_file ) : '';
									}

									echo wp_kses_post( $kubio_admin_page_icon );
									?>
								</div>
								<a target="_blank" href=" <?php echo esc_url( $kubio_admin_page_resource['link'] ); ?>" class="item-description">
									<?php echo esc_html( $kubio_admin_page_resource['description'] ); ?>
								</a>
							</li>
						<?php endforeach; ?>
					</ul>

				</div>
			</div>

		</div>

	</div>

</div>



