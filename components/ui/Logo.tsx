import { Box, BoxProps } from '@mui/material';

interface LogoProps extends BoxProps {
    size?: number;
    color?: string;
}

export default function Logo({ size = 40, color = '#00A884', sx, ...props }: LogoProps) {
    return (
        <Box
            sx={{
                width: size,
                height: size,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                ...sx
            }}
            {...props}
        >
            <svg
                width="100%"
                height="100%"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <g transform="matrix(0.85 0 0 0.85 7.5 7.5)">
                    <path
                        d="M20 20C20 12.268 26.268 6 34 6H75C80.5228 6 85 10.4772 85 16C85 21.5228 80.5228 26 75 26H45V40H70C75.5228 40 80 44.4772 80 50C80 55.5228 75.5228 60 70 60H45V74H75C80.5228 74 85 78.4772 85 84C85 89.5228 80.5228 94 75 94H34C26.268 94 20 87.732 20 80V20Z"
                        fill={color}
                    />
                </g>
            </svg>
        </Box>
    );
}
