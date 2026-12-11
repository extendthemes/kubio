import { usePresetFonts } from '../../../../../../navigation-sidebar/navigation-general-style/style-presets/preset-fonts';
import { TypographyItem } from './typography-item';

const TypographyList = ( { typographyList, onClick, activeTypography } ) => {
	// the "AaBb" letters of each font, one stylesheet for all ( preloaded by the Design button )
	usePresetFonts( typographyList );

	return (
		<div className="kubio-black-wizard-onboarding__typography__list">
			{ typographyList.map( ( typography, index ) => {
				return (
					<TypographyItem
						key={ index }
						typography={ typography }
						onClick={ onClick }
						activeTypography={ activeTypography }
					/>
				);
			} ) }
		</div>
	);
};

export { TypographyList };
