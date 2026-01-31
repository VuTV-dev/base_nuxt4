export const commonValidationMessages = {
  required: '必須項目です',
  emailInvalid: 'メールアドレスの形式が正しくありません',
  maxLength: (n: number) => `${n}文字以内で入力してください`,
  minLength: (n: number) => `${n}文字以上で入力してください`,
  phoneInvalid: '電話番号の形式が正しくありません'
} as const
