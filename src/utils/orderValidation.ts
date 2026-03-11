export type OrderFormFields = {
  name: string
  address: string
  contact: string
  comment: string
}

export type FieldErrors = Partial<Record<keyof OrderFormFields, string>>

const MIN_NAME = 2
const MIN_ADDRESS = 5
const MIN_CONTACT = 5
const MAX_COMMENT = 500

export function validateOrderForm(form: OrderFormFields): FieldErrors {
  const errors: FieldErrors = {}
  const name = form.name.trim()
  const address = form.address.trim()
  const contact = form.contact.trim()
  const comment = form.comment.trim()

  if (!name) {
    errors.name = 'Введите имя'
  } else if (name.length < MIN_NAME) {
    errors.name = `Минимум ${MIN_NAME} символа`
  }

  if (!address) {
    errors.address = 'Введите адрес доставки'
  } else if (address.length < MIN_ADDRESS) {
    errors.address = `Минимум ${MIN_ADDRESS} символов`
  }

  if (!contact) {
    errors.contact = 'Введите контакт (телефон или мессенджер)'
  } else if (contact.length < MIN_CONTACT) {
    errors.contact = `Минимум ${MIN_CONTACT} символов`
  }

  if (comment.length > MAX_COMMENT) {
    errors.comment = `Не более ${MAX_COMMENT} символов`
  }

  return errors
}
