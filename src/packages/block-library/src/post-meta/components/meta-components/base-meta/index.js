import { CanvasIcon } from '@kubio/controls';
const BaseMeta = ( {
	prefix,
	showIcons,
	icon,
	suffix,
	separator,
	link = '#',
	children,
	isLast,
} ) => {
	const getItemWithSpacing = ( item ) => {
		if ( item === undefined ) {
			return '';
		}
		return ` ${ item } `;
	};
	return (
		<>
			<span className="metadata-item">
				{ prefix && (
					<span className="metadata-prefix">
						{ getItemWithSpacing( prefix ) }
					</span>
				) }
				<a href={ link }>
					{ Boolean( showIcons ) && <CanvasIcon name={ icon } /> }
					{ getItemWithSpacing( children ) }
				</a>
				{ suffix && (
					<span className="metadata-suffix">
						{ getItemWithSpacing( suffix ) }
					</span>
				) }
			</span>
			{ ! isLast && (
				<span className="metadata-separator">{ separator }</span>
			) }
		</>
	);
};
export { BaseMeta };
