import {
	Icon,
	// eslint-disable-next-line @wordpress/no-unsafe-wp-apis
	__experimentalStyleProvider as StyleProvider,
} from '@wordpress/components';
import { useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import classNames from 'classnames';
import { KubioLogo } from '@kubio/icons';
import { isKubioEditor, useIsBlockPreview } from '@kubio/core';
import { getBackendData } from '@kubio/utils';

/**
 * In a block preview ( section previews, the page structure thumbnails, the library ) a placeholder shows nothing: the
 * preview shows only the real content.
 *
 * @return {null} nothing
 */
const PreviewPlaceholder = () => null;

const BlockPlaceholder = ( {
	children,
	description = '',
	title = '',
	icon = KubioLogo,
	isSmall = false,
	className = '',
	stopPropagation = true,
	preventDefault = true,
} ) => {
	const classes = classNames( 'h-block-placeholder', className, {
		'h-block-placeholder--small': isSmall,
		'wp-block': ! isKubioEditor(), // add this class to make the notice centered
	} );

	const onContainerClick = useCallback(
		( event ) => {
			if ( stopPropagation ) {
				event.stopPropagation();
			}
			if ( preventDefault ) {
				event.preventDefault();
			}
		},
		[ stopPropagation, preventDefault ]
	);

	const isPreview = useIsBlockPreview();
	if ( isPreview ) {
		return <PreviewPlaceholder icon={ icon } className={ className } />;
	}

	return (
		<StyleProvider document={ top.document }>
			{ /* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the click handler only keeps the click from reaching the block */ }
			<div className={ classes } onClick={ onContainerClick }>
				{ ( !! icon || !! title ) && (
					<div className={ 'h-block-placeholder__title' }>
						{ icon && <Icon icon={ icon } size={ 20 } /> }
						{ title }
					</div>
				) }

				{ description && (
					<div className={ 'h-block-placeholder__description' }>
						{ description }
					</div>
				) }
				{ children && (
					<div className={ 'h-block-placeholder__controls' }>
						{ children }
					</div>
				) }
			</div>
		</StyleProvider>
	);
};

const SmallPlaceholder = ( { message } ) => {
	return (
		<BlockPlaceholder
			isSmall
			icon={ false }
			description={ message }
		></BlockPlaceholder>
	);
};
const adminURL = getBackendData( 'admin_url' );
const spinnerStyle = {
	backgroundImage: `url('${ adminURL }/images/spinner.gif')`,
};

const Spinner = () => {
	return (
		<span className="h-block-placeholder__spinner" style={ spinnerStyle } />
	);
};

const LoadingPlaceholder = ( { message = __( 'Loading…', 'kubio' ) } ) => {
	return (
		<SmallPlaceholder
			message={
				<div className="h-block-placeholder__spinner--wrapper">
					<Spinner />
					<span>{ message }</span>
				</div>
			}
		/>
	);
};

export {
	BlockPlaceholder,
	LoadingPlaceholder,
	PreviewPlaceholder,
	SmallPlaceholder,
};
