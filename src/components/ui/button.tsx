import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-[10px] text-center text-sm font-medium transition-[background-color,border-color,color,transform,box-shadow] duration-150 ease-out active:scale-[0.985] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 cursor-pointer',
  {
    variants: {
      variant: {
        default: 'bg-pine text-white hover:bg-pine-hover',
        secondary: 'bg-subtle text-ink border border-hairline hover:bg-hairline/60',
        outline: 'border border-hairline bg-surface text-ink hover:bg-subtle',
        ghost: 'text-ink hover:bg-subtle',
        destructive: 'bg-danger-ink text-white hover:bg-danger-ink/90',
        link: 'text-pine underline-offset-4 hover:underline',
      },
      size: {
        default: 'min-h-[45px] px-5 py-2.5 text-base sm:text-sm',
        sm: 'min-h-[45px] px-3.5 py-2 text-sm',
        lg: 'min-h-12 px-6 py-3 text-base',
        icon: 'min-h-[45px] min-w-[45px] p-2.5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);

Button.displayName = 'Button';

export { buttonVariants };
