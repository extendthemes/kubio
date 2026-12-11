<?php

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Kubio_Walker_Comment extends Walker_Comment {

	private function printAvatar( $comment, $depth, $args ) {
		if ( 0 != $args['avatar_size'] ) {
			echo get_avatar( $comment, $args['avatar_size'] );
		}
	}

	private function printAuthor( $comment, $depth, $args ) {
		if ( '0' == $comment->comment_approved ) {
			// a comment awaiting moderation shows the name only, without the link
			printf( '<b class="fn">%s</b>', esc_html( get_comment_author( $comment ) ) );
			return;
		}

		printf( '<b class="fn">%s</b>', wp_kses_post( get_comment_author_link( $comment ) ) );
	}

	private function printMetadata( $comment, $depth, $args ) {
		printf(
			'<a href="%s"><time datetime="%s">%s</time></a>',
			esc_url( get_comment_link( $comment, $args ) ),
			esc_attr( get_comment_time( 'c' ) ),
			sprintf(
				/* translators: 1: Comment date, 2: Comment time. */
				esc_html__( '%1$s at %2$s', 'kubio' ),
				esc_html( get_comment_date( '', $comment ) ),
				esc_html( get_comment_time() )
			)
		);

		edit_comment_link( __( 'Edit', 'kubio' ), ' <span class="edit-link">', '</span>' );

		$commenter = wp_get_current_commenter();
		if ( $commenter['comment_author_email'] ) {
			$moderation_note = __( 'Your comment is awaiting moderation.', 'kubio' );
		} else {
			$moderation_note = __(
				'Your comment is awaiting moderation. This is a preview; your comment will be visible after it has been approved.',
				'kubio'
			);
		}

		if ( '0' == $comment->comment_approved ) : ?>
			<em class="comment-awaiting-moderation"><?php echo esc_html( $moderation_note ); ?></em>
			<?php
			endif;
	}

	/**
	 * Outputs a comment in the HTML5 format.
	 *
	 * @since 3.6.0
	 *
	 * @see wp_list_comments()
	 *
	 * @param WP_Comment $comment Comment to display.
	 * @param int        $depth   Depth of the current comment.
	 * @param array      $args    An array of arguments.
	 */
	protected function html5_comment( $comment, $depth, $args ) {
		$tag = 'div' === $args['style'] ? 'div' : 'li';

		$commenter          = wp_get_current_commenter();
		$show_pending_links = ! empty( $commenter['comment_author'] );

		// phpcs:disable
		?>
		<<?php echo tag_escape( $tag ); ?> id="comment-<?php comment_ID(); ?>" <?php comment_class( $this->has_children ? 'parent' : '', $comment ); ?>>
			<article id="div-comment-<?php comment_ID(); ?>" class="comment-body">
				<footer class="comment-meta">
					<div class="comment-author vcard">
						<?php $this->printAvatar( $comment, $depth, $args ); ?>
						<div>
						<div>
							<?php $this->printAuthor( $comment, $depth, $args ); ?>
						</div>
						<div class="comment-metadata ">
							<?php $this->printMetadata( $comment, $depth, $args ); ?>
						</div>
						</div>
					</div>
				</footer><!-- .comment-meta -->

				<div class="comment-content">
					<?php comment_text(); ?>
				</div><!-- .comment-content -->

				<?php
				if ( '1' == $comment->comment_approved || $show_pending_links ) {
					comment_reply_link(
						array_merge(
							$args,
							array(
								'add_below' => 'div-comment',
								'depth'     => $depth,
								'max_depth' => $args['max_depth'],
								'before'    => '<div class="reply">',
								'after'     => '</div>',
							)
						)
					);
				}
				?>
			</article><!-- .comment-body -->
		<?php

		// phpcs:enable
	}
}
