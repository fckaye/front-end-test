import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { getLocalTimeZone, today, type DateValue } from '@internationalized/date'
import { CurrencyDollar, Send01 } from '@untitledui/icons'
import { Form } from 'react-aria-components'
import { DatePicker } from '@/components/application/date-picker/date-picker'
import { FileUpload } from '@/components/application/file-upload/file-upload-base'
import { Button } from '@/components/base/buttons/button'
import { Checkbox } from '@/components/base/checkbox/checkbox'
import { Input } from '@/components/base/input/input'
import { Label } from '@/components/base/input/label'
import { RadioButton, RadioGroup } from '@/components/base/radio-buttons/radio-buttons'
import { Select } from '@/components/base/select/select'
import { TextArea } from '@/components/base/textarea/textarea'
import { Toggle } from '@/components/base/toggle/toggle'
import { categoryOptions, paymentMethodOptions } from './data'
import type { ExpenseCategory, ExpenseClaim, PaymentMethod } from './types'

/** Receipts above this amount (USD) must have a receipt attached – a typical policy rule. */
const RECEIPT_REQUIRED_ABOVE = 75
const MAX_RECEIPT_SIZE = 10 * 1024 * 1024 // 10 MB

interface ReceiptUpload {
  name: string
  size: number
  type: string
  progress: number
}

interface FormValues {
  merchant: string
  amount: string
  category: ExpenseCategory | null
  date: DateValue | null
  paymentMethod: PaymentMethod
  isBillable: boolean
  billableTo: string
  description: string
  receipt: ReceiptUpload | null
  policyAccepted: boolean
}

const emptyValues: FormValues = {
  merchant: '',
  amount: '',
  category: null,
  date: null,
  paymentMethod: 'personal',
  isBillable: false,
  billableTo: '',
  description: '',
  receipt: null,
  policyAccepted: false,
}

type FormErrors = Partial<Record<keyof FormValues, string>>

/** Pure validation so it is easy to unit test and reuse on the server. */
const validate = (values: FormValues): FormErrors => {
  const errors: FormErrors = {}
  const amount = Number(values.amount)

  if (!values.merchant.trim()) errors.merchant = 'Enter the merchant or vendor name.'
  if (!values.amount) errors.amount = 'Enter the amount you paid.'
  else if (!Number.isFinite(amount) || amount <= 0) errors.amount = 'Amount must be greater than zero.'
  if (!values.category) errors.category = 'Choose a category.'
  if (!values.date) errors.date = 'Pick the date of the expense.'
  else if (values.date.compare(today(getLocalTimeZone())) > 0) errors.date = 'The date cannot be in the future.'
  if (values.isBillable && !values.billableTo.trim()) errors.billableTo = 'Which client or project should be billed?'
  if (amount > RECEIPT_REQUIRED_ABOVE && !values.receipt) errors.receipt = `A receipt is required for expenses over $${RECEIPT_REQUIRED_ABOVE}.`
  if (values.receipt && values.receipt.progress < 100) errors.receipt = 'Wait for the receipt to finish uploading.'
  if (!values.policyAccepted) errors.policyAccepted = 'You must confirm the expense policy.'

  return errors
}

interface ExpenseFormProps {
  /** Called with the new claim once the (mock) API request succeeds. */
  onSubmit: (claim: Omit<ExpenseClaim, 'id' | 'status'>) => void
}

export const ExpenseForm = ({ onSubmit }: ExpenseFormProps) => {
  const [values, setValues] = useState<FormValues>(emptyValues)
  // Errors are only shown after the first submit attempt, then update live.
  const [showErrors, setShowErrors] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const uploadTimer = useRef<number | undefined>(undefined)
  const dateLabelId = useId()

  const errors = showErrors ? validate(values) : {}

  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => setValues((current) => ({ ...current, [key]: value }))

  // Make sure a pending fake upload does not tick after unmount.
  useEffect(() => () => window.clearInterval(uploadTimer.current), [])

  /** Simulates uploading the receipt to storage by ramping progress to 100%. */
  const handleReceipt = (files: FileList) => {
    const file = files[0]
    if (!file) return

    window.clearInterval(uploadTimer.current)
    setField('receipt', { name: file.name, size: file.size, type: file.type, progress: 0 })

    uploadTimer.current = window.setInterval(() => {
      setValues((current) => {
        if (!current.receipt) return current
        const progress = Math.min(current.receipt.progress + 20, 100)
        if (progress === 100) window.clearInterval(uploadTimer.current)
        return { ...current, receipt: { ...current.receipt, progress } }
      })
    }, 250)
  }

  const removeReceipt = () => {
    window.clearInterval(uploadTimer.current)
    setField('receipt', null)
  }

  const reset = () => {
    removeReceipt()
    setValues(emptyValues)
    setShowErrors(false)
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setShowErrors(true)
    if (Object.keys(validate(values)).length > 0) return

    setIsSubmitting(true)
    // Stand-in for a real API call (e.g. POST /api/expense-claims).
    await new Promise((resolve) => setTimeout(resolve, 900))
    setIsSubmitting(false)

    onSubmit({
      merchant: values.merchant.trim(),
      amount: Number(values.amount),
      category: values.category!,
      date: values.date!.toString(),
      paymentMethod: values.paymentMethod,
      description: values.description.trim() || undefined,
      receiptName: values.receipt?.name,
      billableTo: values.isBillable ? values.billableTo.trim() : undefined,
    })
    reset()
  }

  return (
    // `validationBehavior="aria"` lets us drive validation ourselves instead of native browser bubbles.
    <Form validationBehavior="aria" onSubmit={handleSubmit} className="flex flex-col gap-5" aria-label="New expense claim">
      <Input
        label="Merchant"
        placeholder="e.g. Delta Air Lines"
        isRequired
        value={values.merchant}
        onChange={(value) => setField('merchant', value)}
        isInvalid={!!errors.merchant}
        hint={errors.merchant}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Input
          label="Amount (USD)"
          placeholder="0.00"
          type="number"
          inputMode="decimal"
          icon={CurrencyDollar}
          isRequired
          value={values.amount}
          onChange={(value) => setField('amount', value)}
          isInvalid={!!errors.amount}
          hint={errors.amount}
        />

        <Select
          label="Category"
          placeholder="Select a category"
          isRequired
          items={categoryOptions}
          value={values.category}
          onChange={(key) => setField('category', key as ExpenseCategory | null)}
          isInvalid={!!errors.category}
          hint={errors.category}
        >
          {(item) => (
            <Select.Item id={item.id} icon={item.icon}>
              {item.label}
            </Select.Item>
          )}
        </Select>
      </div>

      <div className="flex flex-col gap-1.5">
        <span id={dateLabelId} className="text-sm font-medium text-secondary">
          Date of expense <span className="text-brand-tertiary">*</span>
        </span>
        <DatePicker
          aria-labelledby={dateLabelId}
          size="md"
          value={values.date}
          onChange={(value) => setField('date', value)}
          maxValue={today(getLocalTimeZone())}
          isInvalid={!!errors.date}
        />
        {errors.date && <p className="text-sm text-error-primary">{errors.date}</p>}
      </div>

      <RadioGroup value={values.paymentMethod} onChange={(value) => setField('paymentMethod', value as PaymentMethod)} className="gap-3">
        <Label>Payment method</Label>
        {paymentMethodOptions.map((option) => (
          <RadioButton key={option.value} value={option.value} label={option.label} hint={option.hint} />
        ))}
      </RadioGroup>

      <div className="flex flex-col gap-3">
        <Toggle
          label="Billable to a client"
          hint="The amount will be added to the client's next invoice."
          isSelected={values.isBillable}
          onChange={(isSelected) => setField('isBillable', isSelected)}
        />
        {values.isBillable && (
          <Input
            aria-label="Client or project"
            placeholder="e.g. Acme Corp – Q4 onsite"
            isRequired
            value={values.billableTo}
            onChange={(value) => setField('billableTo', value)}
            isInvalid={!!errors.billableTo}
            hint={errors.billableTo}
          />
        )}
      </div>

      <TextArea
        label="Business purpose"
        placeholder="What was this expense for?"
        rows={3}
        value={values.description}
        onChange={(value) => setField('description', value)}
        hint="Optional, but it helps your approver."
      />

      <div className="flex flex-col gap-1.5">
        <span className="text-sm font-medium text-secondary">Receipt</span>
        <FileUpload.Root>
          {!values.receipt && (
            <FileUpload.DropZone
              accept="image/*,.pdf"
              allowsMultiple={false}
              maxSize={MAX_RECEIPT_SIZE}
              hint={`PDF, PNG or JPG (max. 10MB). Required above $${RECEIPT_REQUIRED_ABOVE}.`}
              onDropFiles={handleReceipt}
            />
          )}
          {values.receipt && (
            <FileUpload.List>
              <FileUpload.ListItemProgressBar
                name={values.receipt.name}
                size={values.receipt.size}
                progress={values.receipt.progress}
                onDelete={removeReceipt}
              />
            </FileUpload.List>
          )}
        </FileUpload.Root>
        {errors.receipt && <p className="text-sm text-error-primary">{errors.receipt}</p>}
      </div>

      <Checkbox
        isSelected={values.policyAccepted}
        onChange={(isSelected) => setField('policyAccepted', isSelected)}
        isInvalid={!!errors.policyAccepted}
        label="I confirm this expense complies with the company expense policy"
        hint={errors.policyAccepted ? <span className="text-error-primary">{errors.policyAccepted}</span> : 'False claims may result in disciplinary action.'}
      />

      <div className="flex flex-col-reverse gap-3 border-t border-secondary pt-5 sm:flex-row sm:justify-end">
        <Button type="button" color="secondary" size="md" onClick={reset} isDisabled={isSubmitting}>
          Clear form
        </Button>
        <Button type="submit" color="primary" size="md" iconTrailing={Send01} isLoading={isSubmitting} showTextWhileLoading>
          Submit for approval
        </Button>
      </div>
    </Form>
  )
}
