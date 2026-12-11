import { Content } from '../../inspector/content';
import { Style } from '../../inspector/style';
import { IconList } from './component';
import { Toolbar } from './toolbar';

function IconListEdit( props ) {
	return (
		<>
			<Content { ...props } />
			<Style { ...props } />
			<Toolbar />
			<IconList { ...props } />
		</>
	);
}

export default IconListEdit;
