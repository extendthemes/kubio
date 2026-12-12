import {
	toolbarFactory,
	ToolbarPopover,
	ToolbarRegion,
	ToolbarTypographyControl,
} from '@kubio/controls';
import { ElementsEnum } from '../elements';


// the copyright's text template is PRO only ( not in the free build ), its typography is in both
let TextRegion = () => null;


// the copyright is dynamic text ( no rich text formats ): its text template and the typography of the inspector
export const Toolbar = toolbarFactory( ( { dataHelper } ) => (
	<>
		<TextRegion />
		<ToolbarRegion name="text">
			<ToolbarTypographyControl
				nodeType="p"
				dataHelper={ dataHelper }
				style={ ElementsEnum.CONTAINER }
				// Solid / Gradient / Image, as the panel's Text color ( 62534 )
				withGradient
			/>
		</ToolbarRegion>
	</>
) );
