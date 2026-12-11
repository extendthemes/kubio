const rowAttributes = {
	kubio: {
		props: {
			layout: {
				equalWidth: false,
			},
			media: {
				mobile: {
					layout: {
						horizontalGap: 3,
					},
				},
			},
		},
	},
};

const mediaColumn = ( width, tabletWitdth ) => {
	return {
		name: 'kubio/column',
		attributes: {
			kubio: {
				props: {
					internal: {
						heroSection: {
							type: 'media',
						},
					},
				},
				_style: {
					descendants: {
						container: {
							columnWidth: {
								type: 'custom',
								custom: {
									value: width,
									unit: '%',
								},
							},
							media: {
								tablet: {
									columnWidth: {
										type: 'custom',
										custom: {
											value: tabletWitdth
												? tabletWitdth
												: width,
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
			},
		},
		innerBlocks: [
			{
				name: 'kubio/image',
				attributes: {
					link: {
						typeOpenLink: 'sameWindow',
						lightboxMedia: '',
					},
					alt: '',
					caption: '',
					captionEnabled: false,
					sizeSlug: 'large',
				},
				innerBlocks: [],
			},
		],
	};
};

const frontPageTextColumn = ( width, tabletWitdth ) => {
	return {
		name: 'kubio/column',
		attributes: {
			kubio: {
				props: {
					internal: {
						heroSection: {
							type: 'text',
						},
					},
				},
				_style: {
					descendants: {
						container: {
							columnWidth: {
								type: 'custom',
								custom: {
									value: width,
									unit: '%',
								},
							},
							media: {
								tablet: {
									columnWidth: {
										type: 'custom',
										custom: {
											value: tabletWitdth
												? tabletWitdth
												: width,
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
						container: {},
						inner: {
							customHeight: {
								type: 'fit-to-content',
								'min-height': {
									value: '',
									unit: 'px',
								},
							},
						},
					},
				},
			},
		},
		innerBlocks: [
			{
				name: 'kubio/heading',
				attributes: {
					kubio: {
						props: {
							level: 1,
						},
						style: {
							descendants: {
								text: {
									typography: {
										size: {
											value: 5,
											unit: 'em',
										},
										weight: 600,
									},
									media: {
										mobile: {
											typography: {
												size: {
													value: 2.8,
													unit: 'em',
												},
											},
										},
										tablet: {
											typography: {
												size: {
													value: 3,
													unit: 'em',
												},
											},
										},
									},
								},
							},
						},
					},
					link: {
						typeOpenLink: 'sameWindow',
					},
					content: 'Your vision. Our know-how.',
				},
				innerBlocks: [],
			},
			{
				name: 'kubio/text',
				attributes: {
					kubio: {
						props: {
							type: 'lead',
							isLead: true,
						},
					},
					content:
						'Say in two or three sentences what you do, who it is for and what makes it different. Visitors read this first, so keep it plain and specific.',
					dropCap: false,
				},
				innerBlocks: [],
			},
			{
				name: 'kubio/buttongroup',
				attributes: {
					kubio: {},
				},
				innerBlocks: [
					{
						name: 'kubio/button',
						attributes: {
							kubio: {
								props: {
									buttonWidth: 'fitToContent',
									iconPosition: 'after',
									showIcon: false,
									buttonSize: 'large',
									horizontalAlign: 'center',
								},
								style: {
									descendants: {
										link: {
											textAlign: 'center',
											background: {
												color: 'rgba(var(--kubio-color-1),1)',
											},
											typography: {
												color: '#fff',
												family: 'Open Sans',
												margin: {
													top: '',
													bottom: '2rem',
												},
												size: {
													unit: 'px',
													value: '14',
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
													color: 'rgba(var(--kubio-color-1),1)',
													style: 'solid',
													width: {
														value: '2',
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
												},
												bottom: {
													color: 'rgba(var(--kubio-color-1),1)',
													style: 'solid',
													width: {
														value: '2',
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
												},
												right: {
													color: 'rgba(var(--kubio-color-1),1)',
													style: 'solid',
													width: {
														value: '2',
														unit: 'px',
													},
												},
												left: {
													color: 'rgba(var(--kubio-color-1),1)',
													style: 'solid',
													width: {
														value: '2',
														unit: 'px',
													},
												},
											},
											padding: {
												top: {
													unit: 'px',
													value: '15',
												},
												bottom: {
													unit: 'px',
													value: '15',
												},
												left: {
													unit: 'px',
													value: '30',
												},
												right: {
													unit: 'px',
													value: '30',
												},
											},
											states: {
												hover: {
													background: {
														color: 'rgba(var(--kubio-color-1-variant-4),1)',
													},
													border: {
														top: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
														right: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
														bottom: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
														left: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
													},
												},
											},
										},
										icon: {
											size: {
												unit: 'px',
												value: '14',
											},
											margin: {
												left: {
													value: 10,
													unit: 'px',
												},
												right: {
													value: 0,
													unit: 'px',
												},
											},
										},
									},
								},
							},
							text: 'Get started today',
							link: {
								value: '',
								typeOpenLink: 'sameWindow',
								noFollow: false,
								lightboxMedia: '',
							},
							preserveSpace: {
								text: false,
							},
							icon: {
								name: 'font-awesome/arrow-right',
							},
						},
						innerBlocks: [],
					},
					{
						name: 'kubio/button',
						attributes: {
							kubio: {
								props: {
									buttonWidth: 'fitToContent',
									iconPosition: 'after',
									showIcon: false,
									buttonSize: 'large',
									horizontalAlign: 'center',
								},
								style: {
									descendants: {
										link: {
											textAlign: 'center',
											background: {
												color: 'rgba(var(--kubio-color-5),1)',
											},
											typography: {
												family: 'Open Sans',
												margin: {
													top: '',
													bottom: '2rem',
												},
												size: {
													unit: 'px',
													value: '14',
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
												color: 'rgba(var(--kubio-color-6),1)',
											},
											border: {
												top: {
													color: 'white',
													style: 'solid',
													width: {
														value: 2,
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
												},
												bottom: {
													color: 'white',
													style: 'solid',
													width: {
														value: 2,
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
												},
												right: {
													color: 'white',
													style: 'solid',
													width: {
														value: 2,
														unit: 'px',
													},
												},
												left: {
													color: 'white',
													style: 'solid',
													width: {
														value: 2,
														unit: 'px',
													},
												},
											},
											padding: {
												top: {
													unit: 'px',
													value: '15',
												},
												bottom: {
													unit: 'px',
													value: '15',
												},
												left: {
													unit: 'px',
													value: '30',
												},
												right: {
													unit: 'px',
													value: '30',
												},
											},
											states: {
												hover: {
													background: {
														color: 'rgba(var(--kubio-color-1-variant-4),1)',
													},
													border: {
														top: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
														right: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
														bottom: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
														left: {
															color: 'rgba(var(--kubio-color-1-variant-4),1)',
														},
													},
													typography: {
														color: 'rgba(var(--kubio-color-5),1)',
													},
												},
											},
										},
										icon: {
											size: {
												unit: 'px',
												value: '14',
											},
											margin: {
												left: {
													value: 10,
													unit: 'px',
												},
												right: {
													value: 0,
													unit: 'px',
												},
											},
										},
									},
								},
							},
							text: 'Learn more',
							link: {
								value: '',
								typeOpenLink: 'sameWindow',
								noFollow: false,
								lightboxMedia: '',
							},
							preserveSpace: {
								text: false,
							},
							icon: {
								name: 'font-awesome/arrow-right',
							},
						},
					},
				],
			},
		],
	};
};

const textColumn = ( width, tabletWitdth ) => {
	return {
		name: 'kubio/column',
		attributes: {
			kubio: {
				props: {
					overlapOptions: false,
					layout: {
						horizontalGap: 2,
						verticalGap: 2,
						custom: {
							horizontalGap: {
								unit: 'px',
								value: '',
							},
							verticalGap: {
								unit: 'px',
								value: '',
							},
							horizontalInnerGap: {
								unit: 'px',
								value: '',
							},
							verticalInnerGap: {
								unit: 'px',
								value: '',
							},
						},
						verticalAlign: 'center',
						verticalInnerGap: 2,
						horizontalInnerGap: 2,
					},
					internal: {
						heroSection: {
							type: 'text',
						},
					},
				},
				style: {
					descendants: {
						inner: {
							textAlign: 'center',
							customHeight: {
								type: 'fit-to-content',
								'min-height': {
									value: '',
									unit: 'px',
								},
							},
							media: {
								mobile: {
									textAlign: 'center',
								},
								tablet: {
									textAlign: 'center',
								},
							},
							border: {
								top: {
									style: 'solid',
									radius: {
										left: {
											value: '9',
											unit: 'px',
										},
										right: {
											value: '9',
											unit: 'px',
										},
									},
								},
								right: {
									style: 'solid',
								},
								bottom: {
									style: 'solid',
									radius: {
										left: {
											value: '9',
											unit: 'px',
										},
										right: {
											value: '9',
											unit: 'px',
										},
									},
								},
								left: {
									style: 'solid',
								},
							},
							padding: {
								left: {
									unit: 'px',
								},
								right: {
									unit: 'px',
								},
								top: {
									unit: 'px',
								},
								bottom: {
									unit: 'px',
								},
							},
						},
					},
				},
				_style: {
					descendants: {
						container: {
							columnWidth: {
								type: 'custom',
								custom: {
									unit: '%',
									value: width,
								},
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
										custom: {
											value: tabletWitdth
												? tabletWitdth
												: width,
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
		innerBlocks: [
			{
				name: 'kubio/page-title',
				attributes: {
					kubio: {
						props: {
							level: 'h1',
						},
					},
					templates: {
						normalPage: '{TITLE}',
						normalResultsPage: 'Search results for: {TITLE}',
						errorPage: 'Sorry! Page Not Found!',
						singlePost: '{TITLE}',
						categoryArchive: 'Posts in {TITLE}',
						authorArchive: 'Posts by {TITLE}',
						tagArchive: 'Posts about {TITLE}',
						yearArchive: 'Posts from {TITLE}',
						monthArchive: 'Posts from {TITLE}',
						dayArchive: 'Posts from {TITLE}',
					},
				},
				innerBlocks: [],
			},
		],
	};
};

export { rowAttributes, textColumn, frontPageTextColumn, mediaColumn };
