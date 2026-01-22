'use client';

import * as React from 'react';
import { ThemeProvider, CssBaseline, useMediaQuery } from '@mui/material';
import { AppRouterCacheProvider } from '@mui/material-nextjs/v15-appRouter';
import { lightTheme, darkTheme } from './theme';

interface ThemeContextType {
    mode: 'light' | 'dark' | 'system';
    setMode: (mode: 'light' | 'dark' | 'system') => void;
    actualMode: 'light' | 'dark';
}

export const ThemeContext = React.createContext<ThemeContextType>({
    mode: 'system',
    setMode: () => { },
    actualMode: 'light',
});

export function useThemeMode() {
    return React.useContext(ThemeContext);
}

export default function ThemeRegistry({ children }: { children: React.ReactNode }) {
    const prefersDarkMode = useMediaQuery('(prefers-color-scheme: dark)');
    const [mode, setMode] = React.useState<'light' | 'dark' | 'system'>('system');

    // Load saved theme preference
    React.useEffect(() => {
        const savedMode = localStorage.getItem('theme-mode') as 'light' | 'dark' | 'system' | null;
        if (savedMode) {
            setMode(savedMode);
        }
    }, []);

    // Save theme preference
    const handleSetMode = React.useCallback((newMode: 'light' | 'dark' | 'system') => {
        setMode(newMode);
        localStorage.setItem('theme-mode', newMode);
    }, []);

    // Determine actual theme based on user preference and system setting
    const actualMode = React.useMemo(() => {
        if (mode === 'system') {
            return prefersDarkMode ? 'dark' : 'light';
        }
        return mode;
    }, [mode, prefersDarkMode]);

    const theme = actualMode === 'dark' ? darkTheme : lightTheme;

    return (
        <AppRouterCacheProvider>
            <ThemeContext.Provider value={{ mode, setMode: handleSetMode, actualMode }}>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    {children}
                </ThemeProvider>
            </ThemeContext.Provider>
        </AppRouterCacheProvider>
    );
}
