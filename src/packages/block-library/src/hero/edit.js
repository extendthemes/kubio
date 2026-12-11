import { EMPTY_OBJECT } from '@kubio/constants';
import {
	PlaceholderToolbar,
	SectionPlaceholder,
} from '../section/section-placeholder';
import { Hero } from './component';
import { Content } from './inspector/content';
import { Style } from './inspector/style';
import { Toolbar } from './toolbar';

function BlockEdit( props ) {
	return (
		<>
			<Toolbar />
			<Content />
			<Style />
			<Hero { ...props } />
		</>
	);
}

export default function ( props ) {
	const { attributes } = props;
	const { isPlaceholder = false } = attributes.attrs || EMPTY_OBJECT;

	if ( isPlaceholder ) {
		return (
			<>
				<PlaceholderToolbar />
				<SectionPlaceholder { ...props } />
			</>
		);
	}

	return <BlockEdit { ...props } />;
}
