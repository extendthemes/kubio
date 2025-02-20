import NamesOfBlocks from '../../../blocks-list';
import { __ } from '@wordpress/i18n';

const defaultLoopTemplates = [
	[
		NamesOfBlocks.LOOP_ITEM,
		{
			kubio: {
				style: {
					descendants: {
						inner: {
							margin: {
								bottom: { value: 20, unit: 'px' },
								top: { value: 0, unit: 'px' },
							},
							boxShadow: {
								enabled: true,
								layers: [
									{
										color: 'rgba(0, 0, 0, 0.3)',
										blur: '6',
										spread: '0',
										x: '0',
										y: '3',
										inset: '',
									},
								],
							},
							background: {
								color: 'rgba(var(--kubio-color-5),1)',
							},
							padding: { bottom: { value: 1, unit: 'em' } },
							border: {
								top: {
									radius: {
										left: { value: 8, unit: 'px' },
										right: { value: 8, unit: 'px' },
									},
								},
								right: {
									radius: {
										left: { value: 8, unit: 'px' },
										right: { value: 8, unit: 'px' },
									},
								},
								bottom: {
									radius: {
										right: { value: 8, unit: 'px' },
										left: { value: 8, unit: 'px' },
									},
								},
								left: {
									radius: {
										left: { value: 8, unit: 'px' },
										right: { value: 8, unit: 'px' },
									},
								},
							},
						},
					},
				},
				props: {
					layout: { horizontalInnerGap: 0, verticalInnerGap: 0 },
				},
			},
			slug: 'default',
			label: __( 'Default', 'kubio' ),
		},
		[
			[
				NamesOfBlocks.POST_FEATURED_IMAGE,
				{
					kubio: {
						style: {
							descendants: {
								container: {
									border: {
										top: {
											radius: {
												left: { value: 8, unit: 'px' },
												right: { value: 8, unit: 'px' },
											},
										},
										bottom: {
											radius: {
												right: {
													value: '',
													unit: 'px',
												},
												left: { value: '', unit: 'px' },
											},
										},
									},
								},
							},
						},
					},
					showPlaceholder: false,
					imageSize: 'cover',
					addLink: false,
				},
				[],
			],
			[
				NamesOfBlocks.ROW,
				{
					kubio: {
						props: {
							layout: {
								itemsPerRow: 1,
								equalWidth: false,
								equalHeight: true,
								verticalGap: 1,
								horizontalGap: 2,
							},
						},
					},
				},
				[
					[
						NamesOfBlocks.COLUMN,
						{
							kubio: {
								props: {
									layout: {
										horizontalInnerGap: 0,
										verticalInnerGap: 0,
									},
								},
								_style: {
									descendants: {
										container: {
											columnWidth: { type: 'flexgrow' },
											media: {
												tablet: {
													columnWidth: {
														type: 'flexgrow',
													},
												},
												mobile: {
													columnWidth: {
														type: 'flexgrow',
													},
												},
											},
										},
									},
								},
							},
						},
						[
							[
								NamesOfBlocks.POST_TITLE,
								{
									kubio: {
										style: {
											descendants: {
												container: {
													textAlign: 'left',
												},
											},
										},
									},
									headingType: 'h4',
								},
								[],
							],
							[
								NamesOfBlocks.POST_EXCERPT,
								{
									kubio: {
										style: {
											descendants: {
												text: { textAlign: 'justify' },
											},
										},
									},
									content: '',
									wordCount: 20,
								},
								[],
							],
						],
					],
				],
			],
			[
				NamesOfBlocks.ROW,
				{
					kubio: {
						props: {
							layout: {
								itemsPerRow: 2,
								equalWidth: false,
								equalHeight: true,
								horizontalGap: 2,
								verticalGap: 0,
								horizontalInnerGap: 0,
								verticalInnerGap: 0,
							},
						},

						style: {
							descendants: {
								container: {
									border: {
										top: {
											width: { value: 1, unit: 'px' },
											style: 'solid',
											color: 'rgba(var(--kubio-color-5-variant-2),1)',
											radius: {
												left: { value: '', unit: 'px' },
												right: {
													value: '',
													unit: 'px',
												},
											},
										},
									},
								},
							},
						},
					},
				},
				[
					[
						NamesOfBlocks.COLUMN,
						{
							kubio: {
								props: { layout: { verticalAlign: 'center' } },

								_style: {
									descendants: {
										container: {
											columnWidth: {
												type: 'custom',
												custom: {
													value: 50,
													unit: '%',
												},
											},
											media: {
												tablet: {
													columnWidth: {
														type: 'custom',
														custom: {
															value: 50,
															unit: '%',
														},
													},
												},
												mobile: {
													columnWidth: {
														type: 'custom',
														custom: {
															value: 100,
															unit: '%',
														},
													},
												},
											},
										},
									},
								},
								style: {
									descendants: {
										inner: { textAlign: 'left' },
									},
								},
							},
						},
						[
							[
								NamesOfBlocks.POST_META,
								{
									kubio: {},
									separator: '|',
									showIcons: false,
									dateFormat: 'M j',
									metadata: [
										{
											value: 'author',
											name: __( 'Author', 'kubio' ),
											check: false,
											icon: 'font-awesome/user',
											id: 0,
											prefix: '',
											suffix: '',
										},
										{
											value: 'date',
											name: __( 'Date', 'kubio' ),
											check: true,
											icon: 'font-awesome/calendar',
											id: 1,
											prefix: 'on',
											suffix: '',
										},
										{
											value: 'time',
											name: __( 'Time', 'kubio' ),
											check: false,
											icon: 'font-awesome/clock-o',
											id: 2,
											prefix: '',
											suffix: '',
										},
										{
											value: 'comments',
											name: __( 'Comments', 'kubio' ),
											check: false,
											icon: 'font-awesome/comment',
											id: 3,
											prefix: '',
											suffix: '',
										},
									],
								},
								[],
							],
						],
					],
					[
						NamesOfBlocks.COLUMN,
						{
							kubio: {
								_style: {
									descendants: {
										container: {
											columnWidth: {
												type: 'custom',
												custom: {
													value: 50,
													unit: '%',
												},
											},
											media: {
												tablet: {
													columnWidth: {
														type: 'custom',
														custom: {
															value: 50,
															unit: '%',
														},
													},
												},
												mobile: {
													columnWidth: {
														type: 'custom',
														custom: {
															value: 100,
															unit: '%',
														},
													},
												},
											},
										},
									},
								},
								props: { layout: { verticalAlign: 'center' } },
								style: {
									descendants: {
										inner: { textAlign: 'right' },
									},
								},
							},
						},
						[
							[
								NamesOfBlocks.POST_READ_MORE,
								{
									kubio: {
										props: {
											buttonWidth: 'fitToContent',
											iconPosition: 'after',
											showIcon: true,
											buttonSize: 'custom',
											horizontalAlign: 'center',
											customWidth: {
												lastHorizontalPadding: {
													left: {
														unit: 'px',
														value: '24',
													},
													right: {
														unit: 'px',
														value: '24',
													},
												},
											},
										},
										style: {
											descendants: {
												icon: {
													size: {
														unit: 'px',
														value: 16,
													},
													margin: {
														left: {
															value: 10,
															unit: 'px',
														},
														right: {
															value: '10',
															unit: 'px',
														},
													},
												},
												link: {
													textAlign: 'center',
													typography: {
														color: 'rgba(var(--kubio-color-1),1)',
														family: 'Open Sans',
														margin: {
															top: '',
															bottom: '2rem',
														},
														size: {
															unit: 'px',
															value: '12',
														},
														weight: '600',
														lineHeight: {
															value: '1',
															unit: '',
														},
														transform: 'uppercase',
														letterSpacing: {
															value: '1',
															unit: 'px',
														},
													},
													border: {
														top: {
															radius: {
																right: {
																	value: 5,
																	unit: 'px',
																},
																left: {
																	value: 5,
																	unit: 'px',
																},
															},
														},
														bottom: {
															radius: {
																right: {
																	value: 5,
																	unit: 'px',
																},
																left: {
																	value: 5,
																	unit: 'px',
																},
															},
														},
													},
													padding: {
														top: {
															unit: 'px',
															value: '12',
														},
														bottom: {
															unit: 'px',
															value: '12',
														},
														right: {
															unit: 'px',
															value: 0,
														},
														left: {
															unit: 'px',
															value: 0,
														},
													},
													states: {
														hover: {
															border: {
																right: {
																	color: 'rgba(var(--kubio-color-1-variant-4),1)',
																},
															},
															typography: {
																color: 'rgba(var(--kubio-color-2),1)',
															},
														},
													},
													justifyContent: 'center',
												},
												spacing: { textAlign: 'right' },
											},
										},
									},
									text: __( 'Read more', 'kubio' ),
									link: {
										value: '',
										typeOpenLink: 'sameWindow',
										noFollow: false,
										lightboxMedia: '',
									},
									preserveSpace: { text: false },
									icon: {
										name: __(
											'font-awesome/arrow-right',
											'kubio'
										),
									},
								},
								[],
							],
						],
					],
				],
			],
		],
	],
];

export { defaultLoopTemplates };
