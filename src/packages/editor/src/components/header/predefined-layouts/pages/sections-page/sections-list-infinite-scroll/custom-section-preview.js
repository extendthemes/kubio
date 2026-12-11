import { DeleteItemIcon } from '@kubio/icons';
import { refreshBlockStyleRefs, transformTemplateToBlock } from '@kubio/utils';
import { BlockPreview } from '@wordpress/block-editor';
import { Button, Flex, FlexItem } from '@wordpress/components';
import { useEvent } from '@wordpress/compose';
import {
	forwardRef,
	memo,
	useLayoutEffect,
	useMemo,
	useRef,
} from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { debounce } from 'lodash';
import { FavoriteComponent } from '../../../common';
import { RemoveSectionPopover } from './remove-section-popover';

const extraCSS = {
	css: [
		// global
		'*:not(#extra-unknown-1) { animation-duration: 0s !important; transition-duration: 0s !important; }',
		'#kubio .wp-block-kubio-section__inner { margin-top: 0px; !important;}',
		`html,body{ max-height: 62.5vw !important; overflow: hidden;}`,
		`.block-editor-block-list__block {margin-top:unset; margin-bottom:unset;unset}`,

		// carousel
		`.wp-block-kubio-slider-content { overflow: hidden !important; }`,
		`.wp-block-kubio-slider-content__inner {display: flex !important;}`,

		// slider
		`[data-kubio="kubio/slider"] .wp-block-kubio-slider-content__inner > *:not(:first-child) { display: none;}`,
		`[data-kubio="kubio/slider"] .wp-block-kubio-slider-content__inner > *:first-child { height:100%; }`,
	].join( '' ),
};

const NavigationStyle = {
	css: [
		`.wp-block-kubio-navigation.h-navigation_overlap {position: relative !important;}`,
	],
};

export const CustomSectionPreview = memo(
	forwardRef(
		(
			{
				label = '',
				isPack = false,
				labelSlot,
				uniqueId,
				showFavorite = true,
				isLandscape = false,
				showLabel = true,
				addUniquePreviewAttribute = true,
				onClick,
				onLoad,
				favoriteType,
				favoriteId,
				relatedFavoriteId,
				children,
				content,
				name,
			},
			ref
		) => {
			let outerProps = {};

			if ( addUniquePreviewAttribute ) {
				outerProps = {
					'data-unique-id': uniqueId,
				};
			}

			const onLoadEvent = useEvent( onLoad );

			const { blocks, additionalStyles } = useMemo( () => {
				const block = refreshBlockStyleRefs(
					transformTemplateToBlock( content )
				);

				let nextBlocks = [];

				switch ( block.name ) {
					case 'kubio/header':
					case 'kubio/footer':
						nextBlocks = block.innerBlocks;
						break;
					default:
						nextBlocks = [ block ];
				}

				const addNavigationStyle = nextBlocks.length === 1;

				return {
					blocks: nextBlocks,
					additionalStyles: [
						extraCSS,
						addNavigationStyle ? NavigationStyle : null,
					].filter( Boolean ),
				};
			}, [ content ] );

			const customPreviewRef = useRef( ref );

			useLayoutEffect( () => {
				if ( customPreviewRef.current ) {
					const debouncedSetIsLoading = debounce( () => {
						customPreviewRef.current.setAttribute(
							'data-is-loaded',
							true
						);
						onLoadEvent( true );
					}, 300 );

					const mutationObserver = new MutationObserver(
						debouncedSetIsLoading
					);
					mutationObserver.observe( customPreviewRef.current, {
						childList: true,
						subtree: true,
						attributes: true,
						attributeFilter: [ 'style', 'class', 'data-dnd-id' ],
						attributeOldValue: false,
					} );

					debouncedSetIsLoading();
					return () => {
						debouncedSetIsLoading.cancel();
						mutationObserver.disconnect();
					};
				}
			}, [ onLoadEvent ] );

			const removeCustomRef = useRef();

			return (
				<div
					key={ uniqueId }
					className="kubio-predefined-layouts__screenshot-preview__outer"
					{ ...outerProps }
				>
					<div
						ref={ ref }
						className={ classNames(
							'kubio-predefined-layouts__screenshot-preview__parent',
							{
								'kubio-predefined-layouts__screenshot-preview__parent--with-pack':
									isPack,
								'kubio-predefined-layouts__screenshot-preview__parent--is-landscape':
									isLandscape,
							}
						) }
					>
						<div
							className={
								'kubio-predefined-layouts__screenshot-preview kubio-pro-item--small kubio-predefined-layouts__screenshot-preview--custom'
							}
							onClick={ onClick }
							onKeyDown={ ( event ) => {
								if (
									onClick &&
									( event.key === 'Enter' ||
										event.key === ' ' )
								) {
									event.preventDefault();
									onClick( event );
								}
							} }
							role={ onClick ? 'button' : undefined }
							tabIndex={ onClick ? 0 : undefined }
						>
							<div
								data-custom-section-preview
								ref={ customPreviewRef }
							>
								<BlockPreview
									viewportWidth={ 1440 }
									blocks={ blocks }
									additionalStyles={ additionalStyles }
								/>
							</div>
						</div>
						{ showLabel && (
							<div className="kubio-predefined-layouts__screenshot-preview__label">
								<div className="kubio-predefined-layouts__screenshot-preview__label__with-badge">
									{ label }
								</div>

								<Flex expanded={ false } align="flex-start">
									<FlexItem>
										<Button
											isSmall
											icon={ DeleteItemIcon }
											label={ __(
												'Remove section',
												'kubio'
											) }
											showTooltip
											ref={ removeCustomRef }
										/>
										<RemoveSectionPopover
											buttonRef={ removeCustomRef }
											pattern={ {
												title: label,
												name,
											} }
										/>
									</FlexItem>
									{ showFavorite && (
										<FlexItem>
											<FavoriteComponent
												type={ favoriteType }
												id={ favoriteId }
												relatedFavoriteId={
													relatedFavoriteId
												}
											/>
										</FlexItem>
									) }
								</Flex>
								{ labelSlot }
							</div>
						) }
						{ children }
					</div>
					{ isPack && (
						<div className="kubio-predefined-layouts__screenshot-preview__pack">
							<div className="kubio-predefined-layouts__screenshot-preview__pack__layer kubio-predefined-layouts__screenshot-preview__pack--layer-1" />
							<div className="kubio-predefined-layouts__screenshot-preview__pack__layer kubio-predefined-layouts__screenshot-preview__pack--layer-2" />
						</div>
					) }
				</div>
			);
		}
	)
);
