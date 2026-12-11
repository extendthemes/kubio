import { __ } from '@wordpress/i18n';

const defaultVariation = {
	name: 'default',
	isDefault: true,
	title: __( 'Blog layout', 'kubio' ),
	description: __(
		'This block allows you to add the posts list together with a sidebar to a page. You can delete the sidebar, or place it to the left or right of the posts.',
		'kubio'
	),
	attributes: {},
	innerBlocks: [
		[
			'kubio/row',
			{
				kubio: {
					id: 'iwj0nev3een',
					style: {},
					props: { layout: { equalWidth: false } },
					_props: {},
					_style: {},
				},
				templateLock: 'insert',
			},
			[
				[
					'kubio/column',
					{
						kubio: {
							id: 'LSEqtRcje5n',
							style: {},
							props: {
								internal: { queryLayout: { type: 'query' } },
							},
							_props: {},
							_style: {
								descendants: {
									container: {
										columnWidth: {
											type: 'flexgrow',
											custom: { value: '', unit: '%' },
										},
										media: {
											mobile: {
												columnWidth: {
													type: 'custom',
													custom: {
														value: 100,
														unit: '%',
													},
												},
											},
											tablet: {},
										},
									},
								},
							},
						},
					},
					[
						[
							'kubio/query',
							{
								queryId: 2,
								useMainQuery: true,
								query: {
									perPage: 10,
									pages: 1,
									offset: 0,
									postType: 'post',
									order: 'desc',
									orderBy: 'date',
									search: '',
									exclude: [ 5 ],
									sticky: '',
								},
								kubio: {},
							},
							[
								[
									'kubio/query-loop',
									{
										kubio: {
											id: '_hhkgSES9',
											props: {
												layout: {
													equalWidth: true,
													equalHeight: true,
													itemsPerRow: 2,
													horizontalGap: 2,
													verticalGap: 2,
													horizontalInnerGap: 2,
													verticalInnerGap: 2,
												},
												media: {
													mobile: {
														layout: {
															horizontalGap: 2,
														},
													},
												},
											},
											hash: '5309127c',
										},
										masonry: true,
										notFound: 'No {post_title} found!',
									},
									[
										[
											'kubio/query-loop-item',
											{
												kubio: {
													id: 'Xx32xHniG',
													style: {
														descendants: {
															inner: {
																boxShadow: {
																	enabled: false,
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
																border: {
																	right: {
																		radius: {
																			left: {
																				value: 8,
																				unit: 'px',
																			},
																			right: {
																				value: 8,
																				unit: 'px',
																			},
																		},
																	},
																	left: {
																		radius: {
																			left: {
																				value: 8,
																				unit: 'px',
																			},
																			right: {
																				value: 8,
																				unit: 'px',
																			},
																		},
																	},
																},
																textAlign:
																	'left',
																background: {
																	color: 'rgba(var(--kubio-color-5),1)',
																},
															},
														},
													},
													props: {
														layout: {
															horizontalInnerGap: 3,
															verticalInnerGap: 3,
														},
													},
													hash: '0792a54c',
												},
												slug: 'default',
												label: 'Default',
											},
											[
												[
													'kubio/post-featured-image',
													{
														kubio: {
															id: 'g1cYONRpGR',
															style: {
																descendants: {
																	container: {
																		border: {
																			top: {
																				radius: {
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																			},
																			bottom: {
																				radius: {
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																			},
																		},
																		background:
																			{
																				color: 'rgba(var(--kubio-color-5-variant-2),1)',
																			},
																	},
																	image: {
																		object: {
																			position:
																				'top center',
																		},
																	},
																},
															},
															hash: '8b8dc586',
															props: {
																aspectRatio:
																	'4-3',
															},
														},
														showPlaceholder: true,
														imageSize: 'cover',
														addLink: true,
													},
													[],
												],
												[
													'kubio/row',
													{
														kubio: {
															id: 'PuWavpDZrv',

															props: {
																layout: {
																	itemsPerRow: 3,
																	equalWidth: false,
																	equalHeight: true,
																	horizontalGap: 0,
																	verticalGap: 0,
																	horizontalInnerGap: 0,
																	verticalInnerGap: 0,
																	horizontalAlign:
																		'start',
																},
															},
															hash: '23c17f54',
															style: {
																descendants: {
																	container: {
																		margin: {
																			bottom: {
																				value: 4,
																				unit: 'px',
																			},
																		},
																	},
																},
															},
														},
													},
													[
														[
															'kubio/column',
															{
																kubio: {
																	id: 'q4qXv_V8VQ',

																	style: {
																		descendants:
																			{
																				inner: {
																					textAlign:
																						'left',
																				},
																			},
																	},
																	props: {
																		layout: {
																			verticalAlign:
																				'center',
																			horizontalInnerGap: 0,
																			verticalInnerGap: 0,
																		},
																	},
																	_style: {
																		descendants:
																			{
																				container:
																					{
																						media: {
																							tablet: {
																								columnWidth:
																									{
																										type: 'fitToContent',
																										custom: {
																											value: 33.33,
																											unit: '%',
																										},
																									},
																							},
																							mobile: {
																								columnWidth:
																									{
																										type: 'fitToContent',
																										custom: {
																											value: 100,
																											unit: '%',
																										},
																									},
																							},
																						},
																						columnWidth:
																							{
																								type: 'fitToContent',
																								custom: {
																									value: 33.33,
																									unit: '%',
																								},
																							},
																					},
																			},
																	},
																	hash: '25df40a7',
																},
															},
															[
																[
																	'kubio/post-categories',
																	{
																		kubio: {
																			id: 'RNKAhaHrl1',

																			hash: '1b762a4e',
																			style: {
																				descendants:
																					{
																						link: {
																							typography:
																								{
																									size: {
																										value: 13,
																										unit: 'px',
																									},
																									transform:
																										'',
																									color: 'rgba(var(--kubio-color-1),1)',
																								},
																							states: {
																								hover: {
																									typography:
																										{
																											color: 'rgba(var(--kubio-color-1-variant-4),1)',
																										},
																								},
																							},
																						},
																						placeholder:
																							{
																								typography:
																									{
																										size: {
																											value: 13,
																											unit: 'px',
																										},
																										transform:
																											'',
																										letterSpacing:
																											{
																												value: '',
																												unit: 'px',
																											},
																										weight: 400,
																										color: 'rgba(var(--kubio-color-5-variant-5),1)',
																									},
																								padding:
																									{
																										right: {
																											value: 10,
																											unit: 'px',
																										},
																									},
																							},
																						separator:
																							{
																								padding:
																									{
																										right: {
																											value: 10,
																											unit: 'px',
																										},
																									},
																							},
																					},
																			},
																		},
																		separator:
																			'|',
																		placeholder:
																			'No category  ',
																	},
																	[],
																],
															],
														],
														[
															'kubio/column',
															{
																kubio: {
																	id: 'AeNoy-KXLu',

																	props: {
																		layout: {
																			verticalAlign:
																				'center',
																			horizontalInnerGap: 1,
																			verticalInnerGap: 0,
																		},
																	},
																	_style: {
																		descendants:
																			{
																				container:
																					{
																						columnWidth:
																							{
																								type: 'fitToContent',
																								custom: {
																									value: '',
																									unit: '%',
																								},
																							},
																						media: {
																							mobile: {
																								columnWidth:
																									{
																										type: 'fitToContent',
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
																	hash: '0c072730',
																	style: {
																		descendants:
																			{
																				inner: {
																					padding:
																						{
																							left: {
																								value: 0,
																								unit: 'px',
																							},
																						},
																				},
																			},
																	},
																},
															},
															[
																[
																	'kubio/icon',
																	{
																		kubio: {
																			id: 'NE5ef6k0TU',

																			props: {
																				horizontalAlign:
																					'center',
																			},
																			style: {
																				descendants:
																					{
																						inner: {
																							fill: 'rgba(var(--kubio-color-6),1)',
																							width: {
																								value: 6,
																								unit: 'px',
																							},
																							height: {
																								value: 6,
																								unit: 'px',
																							},
																							states: {
																								hover: {
																									background:
																										{
																											color: 'rgba(45, 45, 134, 0)',
																										},
																									fill: 'rgba(var(--kubio-color-1),1)',
																								},
																							},
																							border: {
																								top: {
																									width: {
																										value: '1',
																										unit: 'px',
																									},
																									color: 'rgb(125, 79, 79)',
																								},
																								right: {
																									width: {
																										value: '1',
																										unit: 'px',
																									},
																									color: 'rgb(125, 79, 79)',
																								},
																								bottom: {
																									width: {
																										value: '1',
																										unit: 'px',
																									},
																									color: 'rgb(125, 79, 79)',
																								},
																								left: {
																									width: {
																										value: '1',
																										unit: 'px',
																									},
																									color: 'rgb(125, 79, 79)',
																								},
																							},
																						},
																					},
																			},
																			hash: '7c4f1463',
																		},
																		link: {
																			value: '',
																			typeOpenLink:
																				'sameWindow',
																			noFollow: false,
																			lightboxMedia:
																				'',
																		},
																		name: 'font-awesome/circle',
																	},
																	[],
																],
															],
														],
														[
															'kubio/column',
															{
																kubio: {
																	id: 'AWwRj8w3Vy',

																	props: {
																		layout: {
																			verticalAlign:
																				'center',
																		},
																	},
																	_style: {
																		descendants:
																			{
																				container:
																					{
																						media: {
																							tablet: {
																								columnWidth:
																									{
																										type: 'fitToContent',
																										custom: {
																											value: 33.33,
																											unit: '%',
																										},
																									},
																							},
																							mobile: {
																								columnWidth:
																									{
																										type: 'fitToContent',
																										custom: {
																											value: 100,
																											unit: '%',
																										},
																									},
																							},
																						},
																						columnWidth:
																							{
																								type: 'fitToContent',
																								custom: {
																									value: 33.33,
																									unit: '%',
																								},
																							},
																					},
																			},
																	},
																	hash: '3bd917a8',
																},
															},
															[
																[
																	'kubio/post-meta',
																	{
																		kubio: {
																			id: 'HIQgHOFXS0',

																			hash: '767b4358',
																			style: {
																				descendants:
																					{
																						metaDataLinks:
																							{
																								typography:
																									{
																										color: 'rgba(var(--kubio-color-5-variant-4),1)',
																										size: {
																											value: 13,
																											unit: 'px',
																										},
																									},
																							},
																					},
																			},
																		},
																		separator:
																			'-',
																		showIcons: false,
																		dateFormat:
																			'F j, Y',
																		metadata:
																			[
																				{
																					value: 'author',
																					name: 'Author',
																					check: false,
																					icon: 'icons8-line-awesome/user',
																					id: 0,
																					prefix: '',
																					suffix: '',
																				},
																				{
																					value: 'date',
																					name: 'Date',
																					check: true,
																					icon: 'icons8-line-awesome/calendar',
																					id: 1,
																					prefix: '',
																					suffix: '',
																				},
																				{
																					value: 'time',
																					name: 'Time',
																					check: false,
																					icon: 'icons8-line-awesome/clock-o',
																					id: 2,
																					prefix: '',
																					suffix: '',
																				},
																				{
																					value: 'comments',
																					name: 'Comments',
																					check: false,
																					icon: 'icons8-line-awesome/comments',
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
													],
												],
												[
													'kubio/post-title',
													{
														kubio: {
															id: 'KD7Uy-41bO',

															style: {
																descendants: {
																	container: {
																		textAlign:
																			'left',
																	},
																},
															},
															hash: '181b09b0',
														},
														headingType: 'h4',
													},
													[],
												],
												[
													'kubio/post-excerpt',
													{
														kubio: {
															id: 'a3BbbcKmXS',

															style: {
																descendants: {
																	text: {
																		typography:
																			{
																				family: 'Mulish',
																				weight: 400,
																			},
																	},
																},
															},
															hash: '8e948fac',
														},
														content: '',
														dropCap: false,
														wordCount: 18,
													},
													[],
												],
												[
													'kubio/divider',
													{
														kubio: {
															id: 'qtSV0ZxZUW',

															props: {
																type: 'line',
															},
															style: {
																descendants: {
																	line: {
																		width: {
																			value: 100,
																			unit: '%',
																		},
																		border: {
																			top: {
																				style: 'solid',
																			},
																			left: {
																				style: 'solid',
																			},
																			right: {
																				style: 'solid',
																			},
																			bottom: {
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																				color: 'rgba(var(--kubio-color-6),0.2)',
																				style: 'solid',
																			},
																		},
																	},
																	outer: {
																		padding:
																			{
																				bottom: {
																					value: '10',
																					unit: 'px',
																				},
																				top: {
																					value: '10',
																					unit: 'px',
																				},
																			},
																	},
																	inner: {
																		fill: 'rgba(var(--kubio-color-1),1)',
																		width: {
																			value: 50,
																			unit: 'px',
																		},
																		height: {
																			value: 50,
																			unit: 'px',
																		},
																		margin: {
																			left: {
																				value: '10',
																				unit: 'px',
																			},
																			right: {
																				value: '10',
																				unit: 'px',
																			},
																		},
																	},
																},
															},
															hash: '795e62cc',
														},
														iconName:
															'font-awesome/star',
													},
													[],
												],
											],
										],
									],
								],
								[
									'kubio/query-pagination',
									{
										kubio: {
											id: '2Bmjjko-v',
											props: {
												layout: {
													equalWidth: false,
													verticalAlign: 'center',
													horizontalAlign: 'center',
													horizontalGap: 0,
												},
												media: {
													tablet: {
														layout: {
															horizontalGap: 2,
														},
													},
												},
											},
											hash: '09d9e194',
										},
									},
									[
										[
											'kubio/column',
											{
												kubio: {
													id: 'yEw7knvl5',
													_style: {
														descendants: {
															container: {
																columnWidth: {
																	type: 'fitToContent',
																},
																media: {
																	mobile: {
																		columnWidth:
																			{
																				type: 'fitToContent',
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
															container: {
																textAlign:
																	'left',
															},
														},
													},
													props: {
														layout: {
															verticalAlign:
																'center',
															horizontalInnerGap: 0,
														},
													},
													hash: '053fa70e',
												},
											},
											[
												[
													'kubio/pagination-nav-button',
													{
														kubio: {
															id: 'Cs42TiEkx',

															props: {
																showIcon: false,
																iconPosition:
																	'before',
																buttonSize:
																	'medium',
																buttonWidth:
																	'fitToContent',
															},
															style: {
																descendants: {
																	icon: {
																		margin: {
																			right: {
																				value: 10,
																				unit: 'px',
																			},
																			left: {
																				value: 0,
																				unit: 'px',
																			},
																		},
																		size: {
																			unit: 'px',
																			value: '12',
																		},
																	},
																	link: {
																		typography:
																			{
																				color: 'rgba(var(--kubio-color-6-variant-4),1)',
																				size: {
																					unit: 'px',
																					value: 14,
																				},
																				weight: '600',
																				transform:
																					'',
																				lineHeight:
																					{
																						value: '1',
																						unit: '',
																					},
																				letterSpacing:
																					{
																						value: '1',
																						unit: 'px',
																					},
																			},
																		states: {
																			hover: {
																				border: {
																					top: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																					bottom: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																					left: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																					right: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																				},
																			},
																		},
																		padding:
																			{
																				top: {
																					unit: 'px',
																					value: '12',
																				},
																				bottom: {
																					unit: 'px',
																					value: '12',
																				},
																				left: {
																					unit: 'px',
																					value: '24',
																				},
																				right: {
																					unit: 'px',
																					value: '24',
																				},
																			},
																		border: {
																			top: {
																				radius: {
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																				color: 'rgba(var(--kubio-color-6),0.2)',
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																			},
																			bottom: {
																				radius: {
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																				color: 'rgba(var(--kubio-color-6),0.2)',
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																			},
																			left: {
																				color: 'rgba(var(--kubio-color-6),0.2)',
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																			},
																			right: {
																				color: 'rgba(var(--kubio-color-6),0.2)',
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																			},
																		},
																	},
																},
															},
															hash: '7a270264',
														},
														text: 'Previous',
														icon: {
															name: 'font-awesome/angle-left',
														},
														action: 'prev',
													},
													[],
												],
											],
										],
										[
											'kubio/column',
											{
												kubio: {
													id: 'EnvaR_1rs',
													style: {
														descendants: {
															container: {
																textAlign:
																	'center',
															},
														},
													},
													_style: {
														descendants: {
															container: {
																columnWidth: {
																	type: 'flexgrow',
																},
																media: {
																	mobile: {
																		columnWidth:
																			{
																				type: 'flexgrow',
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
													hash: '01a62b68',
												},
											},
											[
												[
													'kubio/pagination-numbers',
													{
														kubio: {
															id: 'ExYZYF5nj',

															hash: '583da335',
															style: {
																descendants: {
																	numbers: {
																		typography:
																			{
																				color: 'rgba(var(--kubio-color-6-variant-4),1)',
																			},
																		background:
																			{
																				color: 'rgba(var(--kubio-color-5),0)',
																			},
																		states: {
																			hover: {
																				typography:
																					{
																						color: 'rgba(var(--kubio-color-1),1)',
																					},
																			},
																		},
																		padding:
																			{
																				top: {
																					value: 6,
																					unit: 'px',
																				},
																				bottom: {
																					value: 6,
																					unit: 'px',
																				},
																				left: {
																					value: 12,
																					unit: 'px',
																				},
																				right: {
																					value: 12,
																					unit: 'px',
																				},
																			},
																		border: {
																			top: {
																				radius: {
																					left: {
																						value: 3,
																						unit: 'px',
																					},
																					right: {
																						value: 3,
																						unit: 'px',
																					},
																				},
																			},
																			bottom: {
																				radius: {
																					right: {
																						value: 3,
																						unit: 'px',
																					},
																					left: {
																						value: 3,
																						unit: 'px',
																					},
																				},
																			},
																		},
																	},
																	general: {
																		padding:
																			{
																				left: {
																					value: 2,
																					unit: 'px',
																				},
																				right: {
																					value: 2,
																					unit: 'px',
																				},
																			},
																		typography:
																			{
																				transform:
																					'',
																				weight: 400,
																			},
																	},
																	current: {
																		background:
																			{
																				color: 'rgba(var(--kubio-color-5),0)',
																			},
																		typography:
																			{
																				color: 'rgba(var(--kubio-color-1),1)',
																			},
																		padding:
																			{
																				top: {
																					value: 6,
																					unit: 'px',
																				},
																				bottom: {
																					value: 6,
																					unit: 'px',
																				},
																				left: {
																					value: 12,
																					unit: 'px',
																				},
																				right: {
																					value: 12,
																					unit: 'px',
																				},
																			},
																		border: {
																			top: {
																				radius: {
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																			},
																			bottom: {
																				radius: {
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																			},
																		},
																		states: {
																			hover: {
																				border: {
																					top: {
																						color: 'rgba(var(--kubio-color-1),1)',
																					},
																					right: {
																						color: 'rgba(var(--kubio-color-1),1)',
																					},
																					bottom: {
																						color: 'rgba(var(--kubio-color-1),1)',
																					},
																					left: {
																						color: 'rgba(var(--kubio-color-1),1)',
																					},
																				},
																			},
																		},
																	},
																	outer: {
																		textAlign:
																			'center',
																	},
																	dots: {
																		typography:
																			{
																				weight: 300,
																			},
																	},
																},
															},
														},
													},
													[],
												],
											],
										],
										[
											'kubio/column',
											{
												kubio: {
													id: '6pgoLrKo1',
													_style: {
														descendants: {
															container: {
																columnWidth: {
																	type: 'fitToContent',
																},
																media: {
																	mobile: {
																		columnWidth:
																			{
																				type: 'fitToContent',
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
															container: {
																textAlign:
																	'right',
															},
														},
													},
													props: {
														layout: {
															verticalAlign:
																'center',
															horizontalInnerGap: 0,
														},
													},
													hash: 'bd9e35d0',
												},
											},
											[
												[
													'kubio/pagination-nav-button',
													{
														kubio: {
															id: 'FVsNrcWEk',
															props: {
																showIcon: false,
																iconPosition:
																	'after',
																buttonSize:
																	'medium',
																buttonWidth:
																	'fitToContent',
															},
															style: {
																descendants: {
																	icon: {
																		margin: {
																			right: {
																				value: 0,
																				unit: 'px',
																			},
																		},
																		size: {
																			unit: 'px',
																			value: '12',
																		},
																	},
																	link: {
																		typography:
																			{
																				color: 'rgba(var(--kubio-color-6-variant-4),1)',
																				size: {
																					unit: 'px',
																					value: 14,
																				},
																				weight: 600,
																				transform:
																					'',
																				lineHeight:
																					{
																						value: '1',
																						unit: '',
																					},
																				letterSpacing:
																					{
																						value: '1',
																						unit: 'px',
																					},
																			},
																		states: {
																			hover: {
																				border: {
																					top: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																					bottom: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																					left: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																					right: {
																						color: 'rgba(var(--kubio-color-6-variant-4),1)',
																					},
																				},
																			},
																		},
																		padding:
																			{
																				top: {
																					unit: 'px',
																					value: '12',
																				},
																				bottom: {
																					unit: 'px',
																					value: '12',
																				},
																				left: {
																					unit: 'px',
																					value: '24',
																				},
																				right: {
																					unit: 'px',
																					value: '24',
																				},
																			},
																		border: {
																			top: {
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																				radius: {
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																				color: 'rgba(var(--kubio-color-6),0.2)',
																			},
																			right: {
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																				color: 'rgba(var(--kubio-color-6),0.2)',
																			},
																			bottom: {
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																				radius: {
																					right: {
																						value: 0,
																						unit: 'px',
																					},
																					left: {
																						value: 0,
																						unit: 'px',
																					},
																				},
																				color: 'rgba(var(--kubio-color-6),0.2)',
																			},
																			left: {
																				style: 'solid',
																				width: {
																					value: 1,
																					unit: 'px',
																				},
																				color: 'rgba(var(--kubio-color-6),0.2)',
																			},
																		},
																	},
																},
															},
															hash: 'ed9ed6f8',
														},
														text: 'Next',
														icon: {
															name: 'font-awesome/angle-right',
														},
														action: 'next',
													},
													[],
												],
											],
										],
									],
								],
							],
						],
					],
				],
				[
					'kubio/column',
					{
						kubio: {
							id: 'RhZw9xa-781',
							style: {},
							props: {
								internal: { queryLayout: { type: 'sidebar' } },
							},
							_props: {},
							_style: {
								descendants: {
									container: {
										columnWidth: {
											type: 'custom',
											custom: { value: 25, unit: '%' },
										},
										media: {
											mobile: {
												columnWidth: {
													type: 'custom',
													custom: {
														value: 100,
														unit: '%',
													},
												},
											},
											tablet: {
												columnWidth: {
													type: 'custom',
													custom: {
														value: 33,
														unit: '%',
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
							'kubio/sidebar',
							{
								slug: null,
								kubio: {
									id: '461iWpMuGOE',
									style: {},
									_props: {},
									_style: {},
								},
								tagName: 'div',
							},
							[],
						],
					],
				],
			],
		],
	],
};

const variations = [ defaultVariation ];

export { variations };
