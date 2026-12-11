import { ucwords } from '@kubio/utils';
import SeparatorHorizontalLine from '../../separator-horizontal-line';

const FontListItem = ( {
	item,
	style, // Style object to be applied to row (to position it)
	isSelected,
	onClick,
	pastSeparator = false,
} ) => {
	const isSeparator = !! item.separator;

	if ( isSeparator ) {
		style = { ...style, height: 20, top: style.top - 5 };
		return (
			<div style={ style }>
				<SeparatorHorizontalLine
					className={ 'kubio-font-list-category-separator' }
					fit={ true }
				/>
			</div>
		);
	}
	if ( pastSeparator ) {
		style = {
			...style,
			top: style.top - 15,
		};
	}

	const itemClassName = [
		isSelected ? 'selected-font' : '',
		'kubio-font-list-preview-item',
	].join( ' ' );

	const fontPreview = {
		fontFamily: [ item.family, 'sans-serif' ].join( ',' ),
	};
	let label = item.family || 'Unknown Font';
	label = label.replace( /["-]/g, '' );
	label = ucwords( label );

	return (
		// eslint-disable-next-line jsx-a11y/click-events-have-key-events
		<div
			tabIndex={ 0 }
			role={ 'button' }
			style={ style }
			className={ itemClassName }
			onClick={ () => onClick( item ) }
		>
			{ /* Google fonts: the image of the name from WordPress's Google Fonts collection ( s.w.org ), so browsing
			the list loads nothing from Google; the other fonts are already on the page */ }
			{ item.preview ? (
				<span className="kubio-font-list-preview-item__image">
					<img src={ item.preview } alt={ label } loading="lazy" />
				</span>
			) : (
				<span style={ fontPreview }>{ label }</span>
			) }
		</div>
	);
};

export default FontListItem;
