import { prop, getModelForClass, ReturnModelType, Severity, modelOptions } from '@typegoose/typegoose'
import { Base } from '@typegoose/typegoose/lib/defaultClasses'
import { Schema } from 'mongoose'
import { ExperimentGroup } from './context'

@modelOptions({ options: { allowMixed: Severity.ALLOW } })
export class Answer {
  @prop()
  question: Schema.Types.Mixed & { id: any }
  @prop()
  response: Schema.Types.Mixed
}

@modelOptions({ options: { allowMixed: Severity.ALLOW } })
export class User implements Base<string> {
  _id: string
  id: string
  @prop({ required: true, index: true, unique: true })
  username: string
  @prop({ required: true })
  salt: string
  @prop({ required: true })
  hashedPassword: string
  @prop({ required: true })
  parentName: string
  @prop({ required: true })
  parentDNI: string
  @prop()
  email?: string
  @prop({ default: false })
  isForumPrimary?: boolean
  @prop()
  forumVerifiedAt?: Date
  @prop({ _id: false, type: Answer })
  answers: Answer[]
  @prop()
  experimentGroup: ExperimentGroup

  @prop({ _id: false })
  profile: {
    nickName: string
    avatarURL: string
  }

  get answeredQuestionIds() { return this.answers.map(({ question }) => question.id) }

  /**
   * @returns true if the user can access the forum
   */
  get canAccessForum(): boolean {
    return Boolean(this.email && this.isForumPrimary && this.forumVerifiedAt)
  }

  /**
   * 
   * @param email is the email to search
   * @param primaryUserId is the id of the user to set as primary
   * @returns the updated primary user
   */

  static async setForumPrimary(this: ReturnModelType<typeof User>, email: string, primaryUserId: string) {
    const normalizedEmail = this.standarizeIdentifier(email)

    await this.updateMany(
      { email: normalizedEmail },
      { $set: { isForumPrimary: false } }
    ).exec()

    return this.findByIdAndUpdate(
      primaryUserId,
      { $set: { isForumPrimary: true, forumVerifiedAt: new Date() } },
      { new: true }
    ).exec()
  }


  /**
   * 
   * @param username is the non-standarized username (could have UpperCase letters)
   * @returns the user from the DB
   */
  static findByUsername(this: ReturnModelType<typeof User>, username: string) {
    return this.findOne({ 'username': this.standarizeIdentifier(username) })
  }

  /**
 * 
 * @param mail is the non-standarized email (could have UpperCase letters)
 * @returns the user from the DB
 */
  static findByEmail(this: ReturnModelType<typeof User>, email: string) {
    return this.findOne({ 'email': this.standarizeIdentifier(email) })
  }

  /**
   * @param email is the email to search
   * @returns all users associated with this email
   */
  static findAllByEmail(this: ReturnModelType<typeof User>, email: string) {
    return this.find({ 'email': this.standarizeIdentifier(email) })
  }

  static standarizeIdentifier(this: ReturnModelType<typeof User>, username: string) {
    return username.toLowerCase()
  }
}

export const UserModel = getModelForClass<typeof User>(User)