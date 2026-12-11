import { prop, getModelForClass, ReturnModelType, modelOptions, Severity } from '@typegoose/typegoose'
import * as crypto from 'crypto'

export const CODE_EXPIRATION_SECONDS = 900 // 15 minutos
export const RESEND_COOLDOWN_SECONDS = 60
export const MAX_VERIFICATION_ATTEMPTS = 5
export const VERIFICATION_CODE_LENGTH = 6

export const generateVerificationCode = (): string => {
  const min = 10 ** (VERIFICATION_CODE_LENGTH - 1)
  const max = 10 ** VERIFICATION_CODE_LENGTH
  return crypto.randomInt(min, max).toString()
}

@modelOptions({ options: { allowMixed: Severity.ALLOW } })
export class ForumVerificationCode {
  @prop({ required: true, index: true })
  email: string

  @prop({ required: true })
  userId: string

  @prop({ required: true })
  code: string

  @prop({ default: 0 })
  attempts: number

  @prop({ required: true, default: Date.now, expires: CODE_EXPIRATION_SECONDS })
  createdAt: Date

  static findLatestByEmailAndUser(this: ReturnModelType<typeof ForumVerificationCode>, email: string, userId: string) {
    return this.findOne({ email: email.toLowerCase(), userId }).sort({ createdAt: -1 })
  }

  static findLatestByUser(this: ReturnModelType<typeof ForumVerificationCode>, userId: string) {
    return this.findOne({ userId }).sort({ createdAt: -1 })
  }
}

export const ForumVerificationCodeModel = getModelForClass<typeof ForumVerificationCode>(ForumVerificationCode)
