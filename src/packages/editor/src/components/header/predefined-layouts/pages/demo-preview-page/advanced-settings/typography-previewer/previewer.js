import _ from 'lodash';
import { memo, useCallback, useMemo, useRef } from '@wordpress/element';
import { typographyConfig } from '@kubio/style-manager';
import { ModalTooltip } from '@kubio/controls';
import { __ } from '@wordpress/i18n';

const holdersToShow = [ 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p' ];

const previewItems = [
	{ label: __( 'Heading 1', 'kubio' ), holder: 'h1' },
	{ label: __( 'Heading 2', 'kubio' ), holder: 'h2' },
	{ label: __( 'Heading 3', 'kubio' ), holder: 'h3' },
	{ label: __( 'Heading 4', 'kubio' ), holder: 'h4' },
	{ label: __( 'Heading 5', 'kubio' ), holder: 'h5' },
	{ label: __( 'Heading 6', 'kubio' ), holder: 'h6' },
	{ label: __( 'Paragraph', 'kubio' ), holder: 'p' },
];

const Previewer = memo( ( { typography } ) => {
	const styleByHolder = useMemo( () => {
		const holders = _.get( typography, 'holders', {} );
		const filteredHolders = _.pick( holders, holdersToShow );

		return filteredHolders;
	}, [ typography ] );

	const getStyle = useCallback(
		( holder ) => {
			const styleObj = _.get( styleByHolder, holder );
			if ( ! styleObj ) {
				return {};
			}
			const css = typographyConfig.getTypographyCss(
				styleObj,
				null,
				false
			);
			const cssWithoutColor = _.omit( css, 'color' );
			return cssWithoutColor;
		},
		[ styleByHolder ]
	);

	if ( ! typography ) {
		return <></>;
	}

	return (
		<td className="kubio-predefined-layouts__typography-previewer__text-container">
			{ previewItems.map( ( { label, holder } ) => {
				const style = getStyle( holder );
				return (
					<HolderText
						key={ holder }
						style={ style }
						holder={ holder }
						styleByHolder={ styleByHolder }
					>
						{ label }
					</HolderText>
				);
			} ) }
		</td>
	);
} );

const HolderText = memo( ( { children, styleByHolder, holder, style } ) => {
	const ref = useRef();

	const tooltipText = useMemo( () => {
		const styleObj = _.get( styleByHolder, holder );
		const { family, weight, size } = styleObj;
		const fontSize = `${ size?.value }${ size?.unit }`;
		return `${ family }, ${ weight }, ${ fontSize }`;
	}, [ styleByHolder, holder ] );

	return (
		<>
			<span
				className="kubio-predefined-layouts__typography-previewer__text"
				style={ style }
				ref={ ref }
			>
				{ children }
			</span>
			<span className="kubio-predefined-layouts__typography-previewer__text-separator">
				,&nbsp;
			</span>
			<ModalTooltip anchorRef={ ref }>{ tooltipText }</ModalTooltip>
		</>
	);
} );

export { Previewer };
