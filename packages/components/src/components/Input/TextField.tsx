import React from 'react'
import Input from './Input'
import type { InputBaseProps, TextInputProps } from './types'

export type TextFieldProps = Omit<
    React.InputHTMLAttributes<HTMLInputElement> &
        TextInputProps &
        InputBaseProps,
    'type'
>

const TextField = React.forwardRef<HTMLInputElement, TextFieldProps>(
    (props, ref) => {
        return <Input ref={ref} {...props} type="text" />
    }
)

TextField.displayName = 'TextField'

export default TextField
