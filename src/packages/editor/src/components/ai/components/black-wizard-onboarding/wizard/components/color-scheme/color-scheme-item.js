import { ColorIndicator } from '@wordpress/components';
import { useMemo } from '@wordpress/element';
import clsx from 'clsx';
import { getColorPalettesAreEqual } from '@kubio/utils';
import _ from 'lodash';

const ColorSchemeItem = ( { palette, onClick, activePaletteColors } ) => {
	const visibleColors = useMemo( () => {
		return palette?.colors?.slice?.( 0, 3 );
	}, [ palette ] );
	const isActive = useMemo( () => {
		return getColorPalettesAreEqual( palette?.colors, activePaletteColors );
	}, [ activePaletteColors, palette ] );
	if ( visibleColors.length !== 3 ) {
		return;
	}
	const firstColor = _.get( visibleColors, 0 );
	const secondColor = _.get( visibleColors, 1 );
	const thirdColor = _.get( visibleColors, 2 );
	return (
		<div
			className={ clsx(
				'kubio-black-wizard-onboarding__color-scheme__item',
				{
					'kubio-black-wizard-onboarding__color-scheme__item--active':
						isActive,
				}
			) }
			onClick={ () => {
				onClick( palette );
			} }
			aria-hidden="true"
		>
			<div className="kubio-black-wizard-onboarding__color-scheme__item__background">
				<div className="kubio-black-wizard-onboarding__color-scheme__item__inner">
					<ColorIndicator
						colorValue={ `rgb(${ firstColor.color.join( ',' ) })` }
					/>
					<div className="kubio-black-wizard-onboarding__color-scheme__color-wrapper">
						<ColorIndicator
							colorValue={ `rgb(${ secondColor.color.join(
								','
							) })` }
						/>
						<div className="kubio-black-wizard-onboarding__color-scheme__color-wrapper">
							<ColorIndicator
								colorValue={ `rgb(${ thirdColor.color.join(
									','
								) })` }
							/>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export { ColorSchemeItem };
