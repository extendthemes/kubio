import { LanguageSelector } from './component';
import { Content } from './inspector/content';

/*import { Style } from './inspector/style';*/

function LanguageSelectorEdit(props) {
	return (
		<>
			<Content />
			{/*<Style />*/}
			<LanguageSelector {...props} />
		</>
	);
}

export default LanguageSelectorEdit;
