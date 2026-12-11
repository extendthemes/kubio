import { Copyright } from './component';


let Controls = () => null;


function CopyrightEdit( props ) {
	return (
		<>
			<Controls />
			<Copyright { ...props } />
		</>
	);
}

export default CopyrightEdit;
