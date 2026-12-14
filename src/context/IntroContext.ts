import { createContext, useContext } from 'react';

/** `true` once the intro screen has finished (or when there is no intro, e.g. admin). */
export const IntroContext = createContext<boolean>(true);

export const useIntroDone = () => useContext(IntroContext);
