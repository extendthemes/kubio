import { ColorSchemeItem } from './color-scheme-item';

const ColorSchemeList = ( { paletteList, onClick, activePaletteColors } ) => {
	return (
		<div className="kubio-black-wizard-onboarding__color-scheme__list">
			{ paletteList.map( ( palette, index ) => {
				return (
					<ColorSchemeItem
						key={ index }
						palette={ palette }
						onClick={ onClick }
						activePaletteColors={ activePaletteColors }
					/>
				);
			} ) }
		</div>
	);
};

export { ColorSchemeList };
