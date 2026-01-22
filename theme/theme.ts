'use client';

import { createTheme } from '@mui/material/styles';

// WhatsApp-inspired color palette
const lightPalette = {
    primary: {
        main: '#00A884',
        dark: '#008069',
        light: '#25D366',
        contrastText: '#FFFFFF',
    },
    secondary: {
        main: '#667781',
        dark: '#111B21',
        light: '#8696A0',
    },
    background: {
        default: '#FFFFFF',
        paper: '#F0F2F5',
    },
    text: {
        primary: '#111B21',
        secondary: '#667781',
    },
    divider: '#E9EDEF',
    success: {
        main: '#25D366',
    },
    error: {
        main: '#EA0038',
    },
};

const darkPalette = {
    primary: {
        main: '#00A884',
        dark: '#008069',
        light: '#25D366',
        contrastText: '#FFFFFF',
    },
    secondary: {
        main: '#8696A0',
        dark: '#E9EDEF',
        light: '#667781',
    },
    background: {
        default: '#0B141A',
        paper: '#202C33',
    },
    text: {
        primary: '#E9EDEF',
        secondary: '#8696A0',
    },
    divider: '#2A3942',
    success: {
        main: '#25D366',
    },
    error: {
        main: '#EA0038',
    },
};

// Custom colors for chat bubbles
declare module '@mui/material/styles' {
    interface Palette {
        chatBubble: {
            sent: string;
            received: string;
        };
    }
    interface PaletteOptions {
        chatBubble?: {
            sent: string;
            received: string;
        };
    }
}

export const lightTheme = createTheme({
    palette: {
        mode: 'light',
        ...lightPalette,
        chatBubble: {
            sent: '#D9FDD3',
            received: '#FFFFFF',
        },
    },
    typography: {
        fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
        h1: { fontWeight: 500 },
        h2: { fontWeight: 500 },
        h3: { fontWeight: 500 },
        h4: { fontWeight: 500 },
        h5: { fontWeight: 500 },
        h6: { fontWeight: 500 },
        body1: { fontWeight: 400 },
        body2: { fontWeight: 400 },
        caption: { fontWeight: 300 },
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    borderRadius: 24,
                    padding: '8px 24px',
                },
                contained: {
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: 'none',
                    },
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    boxShadow: 'none',
                    border: '1px solid #E9EDEF',
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    width: 40,
                    height: 40,
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    '&.Mui-selected': {
                        backgroundColor: '#F0F2F5',
                    },
                },
            },
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    width: 40,
                    height: 40,
                },
            },
        },
    },
});

export const darkTheme = createTheme({
    palette: {
        mode: 'dark',
        ...darkPalette,
        chatBubble: {
            sent: '#005C4B',
            received: '#202C33',
        },
    },
    typography: {
        fontFamily: 'Roboto, Helvetica, Arial, sans-serif',
        h1: { fontWeight: 500 },
        h2: { fontWeight: 500 },
        h3: { fontWeight: 500 },
        h4: { fontWeight: 500 },
        h5: { fontWeight: 500 },
        h6: { fontWeight: 500 },
        body1: { fontWeight: 400 },
        body2: { fontWeight: 400 },
        caption: { fontWeight: 300 },
    },
    shape: {
        borderRadius: 8,
    },
    components: {
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: 'none',
                    borderRadius: 24,
                    padding: '8px 24px',
                },
                contained: {
                    boxShadow: 'none',
                    '&:hover': {
                        boxShadow: 'none',
                    },
                },
            },
        },
        MuiTextField: {
            styleOverrides: {
                root: {
                    '& .MuiOutlinedInput-root': {
                        borderRadius: 8,
                    },
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    boxShadow: 'none',
                    border: '1px solid #2A3942',
                },
            },
        },
        MuiAvatar: {
            styleOverrides: {
                root: {
                    width: 40,
                    height: 40,
                },
            },
        },
        MuiListItemButton: {
            styleOverrides: {
                root: {
                    borderRadius: 8,
                    '&.Mui-selected': {
                        backgroundColor: '#2A3942',
                    },
                },
            },
        },
        MuiIconButton: {
            styleOverrides: {
                root: {
                    width: 40,
                    height: 40,
                },
            },
        },
    },
});
