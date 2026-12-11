import { __ } from '@wordpress/i18n';

const variations = [
	{
		name: 'default',
		isDefault: true,
		// translators: block variation title: the comments of a post, "Post" as a noun modifier, not the verb "to post"
		title: __( 'Post comments', 'kubio' ),
		description: __( 'Post comments', 'kubio' ),
		attributes: {
			kubio: {
				style: {
					descendants: {
						commentAuthorName: {
							typography: {
								weight: 400,
								color: 'rgba(var(--kubio-color-5-variant-4),1)',
								size: { value: 14, unit: 'px' },
							},
							margin: { top: { value: '', unit: 'px' } },
						},
						commentAvatar: {
							margin: {
								right: { value: 5, unit: 'px' },
								top: { value: '', unit: 'px' },
								left: { value: '', unit: 'px' },
							},
							padding: { top: { value: '', unit: 'px' } },
						},
						comment: {
							border: {
								top: { style: 'solid' },
								bottom: { style: 'solid' },
								left: {
									style: 'solid',
									width: { value: 1, unit: 'px' },
									color: 'rgba(var(--kubio-color-6),0.2)',
								},
							},
							padding: {
								top: { value: 0, unit: 'px' },
								bottom: { value: 0, unit: 'px' },
								left: { value: 12, unit: 'px' },
								right: { value: 12, unit: 'px' },
							},
							margin: { top: { value: 20, unit: 'px' } },
						},
						alternateComment: {
							border: {
								top: { style: 'none' },
								right: { style: 'none' },
								bottom: { style: 'none' },
								left: {
									style: 'solid',
									width: { value: 1, unit: 'px' },
									color: 'rgba(var(--kubio-color-6),0.2)',
								},
							},
							padding: {
								top: { value: 0, unit: 'px' },
								bottom: { value: 0, unit: 'px' },
								left: { value: 12, unit: 'px' },
								right: { value: 12, unit: 'px' },
							},
							margin: { top: { value: 20, unit: 'px' } },
						},
						commentReplies: {
							margin: { left: { value: 12, unit: 'px' } },
						},
						commentsContainer: {
							margin: { left: { value: -10, unit: 'px' } },
						},
						commentReply: {
							typography: {
								color: 'rgba(var(--kubio-color-1),1)',
							},
							states: {
								hover: {
									typography: {
										color: 'rgba(var(--kubio-color-1-variant-4),1)',
									},
								},
							},
						},
						commentAuthorSays: {
							typography: {
								color: 'rgba(var(--kubio-color-5-variant-4),1)',
								size: { value: 14, unit: 'px' },
							},
						},
						commentDate: {
							typography: {
								color: 'rgba(var(--kubio-color-5-variant-4),1)',
								size: { value: 14, unit: 'px' },
							},
						},
						commentEdit: {
							typography: {
								color: 'rgba(var(--kubio-color-5-variant-4),1)',
								size: { value: 14, unit: 'px' },
							},
						},
						descendants: {
							commentAuthorLink: {
								typography: {
									weight: 400,
									color: 'rgba(var(--kubio-color-5-variant-4),1)',
									size: { value: 14, unit: 'px' },
								},
								margin: { top: { value: '', unit: 'px' } },
							},
						},
						commentAuthorLink: {
							typography: {
								color: 'rgba(var(--kubio-color-6-variant-4),1)',
							},
						},
					},
				},
			},
			prefix: '',
			noCommentsTitle: __( 'No responses yet', 'kubio' ),
			oneCommentTitle: __( 'One response', 'kubio' ),
			avatarSize: '40',
			multipleComments: __( '{COMMENTS-COUNT} Responses', 'kubio' ),
			commentsDisabled: __( 'Comments are closed', 'kubio' ),
		},
	},
];

export { variations };
