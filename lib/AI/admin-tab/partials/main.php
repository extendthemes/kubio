<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$kubio_ai_key = kubio_ai_get_key();
?>

<div class="tab-page kubio-ai-info-tab">
	<div class="get-started-with-kubio limited-width">
	<div class="kubio-admin-page-section">
			<div class="kubio-admin-page-section-header">
				<h2 class="kubio-admin-page-section-title"><?php echo esc_html( 'Kubio AI', 'kubio' ); ?></h2>
			</div>
			<div class="kubio-admin-page-section-content" id="kubio-ai-info-content">
				<p class="spinner-holder">
					<?php
					echo wp_kses(
						sprintf(
							// translators: %s: spinner icon
							esc_html__( '%s Retrieving data...', 'kubio' ),
							sprintf(
								'<span class="loader">%s</span>',
								kubio_get_iframe_loader(
									array(
										'size'  => '19px',
										'color' => '#2271B1',
									)
								)
							)
						),
						kubio_iframe_loader_allowed_html()
					);
					?>
				</p>
			</div>
	</div>
</div>

<?php
wp_add_inline_script(
	'kubio-admin-area',
	sprintf(
		'window.aiInfoInit(%s)',
		wp_json_encode(
			array(
				'connected'     => ! ! $kubio_ai_key,
				'loader_iframe' => kubio_get_iframe_loader(
					array(
						'size'  => '19px',
						'color' => '#2271B1',
					)
				),
			)
		)
	)
);
?>
