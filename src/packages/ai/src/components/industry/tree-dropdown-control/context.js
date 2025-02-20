import {
	useEffect,
	useState,
	useMemo,
	useRef,
	createPortal,
	useCallback,
	createContext,
	useContext,
} from '@wordpress/element';

const TreeDropdownContext = createContext( {} );

const useTreeDropdownContext = () => {
	return useContext( TreeDropdownContext );
};

export { TreeDropdownContext, useTreeDropdownContext };
