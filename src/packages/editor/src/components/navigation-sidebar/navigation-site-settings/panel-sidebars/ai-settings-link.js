import { KubioAI } from '@kubio/icons';
import { Flex, Icon } from '@wordpress/components';
import { __ } from '@wordpress/i18n';
import { NestedSidebarLink } from '../../../nested-sidebar';

// Site settings > Advanced > AI Settings: the AI settings screen ( shown when the AI is off too, it turns it on )
export const AISettingsLink = () => {
	return (
		<NestedSidebarLink
			name={ 'ai-settings' }
			label={
				<Flex
					align="center"
					gap={ 2 }
					justify="flex-start"
					alignItems="center"
				>
					<Icon icon={ KubioAI } size={ 18 } />
					<span>{ __( 'AI Settings', 'kubio' ) }</span>
				</Flex>
			}
		/>
	);
};
