import { AccordionItem } from './component';
import { DataHelperContextFromClientId } from '@kubio/inspectors';
import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';
import { useAccordionContext } from '../../context';

function AccordionItemEdit( props ) {
	const context = useAccordionContext();
	const { accordionClientId } = context;
	const accordionProps = {
		clientId: accordionClientId,
	};

	return (
		<>
			<DataHelperContextFromClientId clientId={ accordionClientId }>
				<Content { ...accordionProps } />
				<Style { ...accordionProps } />
			</DataHelperContextFromClientId>
			<AccordionItem { ...props } />
		</>
	);
}

export default AccordionItemEdit;
