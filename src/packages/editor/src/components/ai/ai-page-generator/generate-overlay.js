import { KubioAI } from '@kubio/icons';
import { Flex, FlexBlock } from '@wordpress/components';
import { createPortal, memo } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import { Icon } from '@wordpress/icons';

export const GenerateOverlay = memo(
	( { message, withFooter = true, icon = KubioAI } ) => {
		return createPortal(
			<div className={ 'kubio-ai-page-generator-overlay' }>
				<Flex align="center" justify="center">
					<FlexBlock>
						<Icon
							className="kubio-ai-logo-animated kubio-ai-logo-colored"
							icon={ icon }
						/>
						<h2>{ message }</h2>
					</FlexBlock>
				</Flex>
				{ withFooter && (
					<div className="kubio-ai-page-generator-overlay__footer">
						<p
							dangerouslySetInnerHTML={ {
								__html: sprintf(
									// translators: %s is the url to pexels
									__(
										'The media items like photos and videos are provided by %s',
										'kubio'
									),
									`<a href='https://www.pexels.com/' target='_blank'>Pexels</a>`
								),
							} }
						/>
					</div>
				) }
			</div>,
			window.document.body
		);
	}
);
