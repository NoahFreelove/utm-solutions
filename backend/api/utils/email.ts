import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* 
 * Sends an email to the user to verify their email address. This email gets sent from
 * the opsbrainworks@gmail.com account.
 */
export const sendVerificationEmail = async (
    email: string, 
    code: string, 
    first_name: string, 
    last_name: string,
    token: string
) => {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER!,
                pass: process.env.EMAIL_PASSWORD!,
            },
        });

        const htmlTemplate = fs.readFileSync(path.join(__dirname, '../../utils/verification-template.html'), 'utf8');

        const htmlContent = htmlTemplate.replace('{{VERIFICATION_CODE}}', code)
                                        .replace('{{FIRST_NAME}}', first_name)
                                        .replace('{{LAST_NAME}}', last_name)
                                        .replace('{{TOKEN}}', token);

        const mailOptions = {
            from: process.env.EMAIL_USER!,
            to: email,
            subject: 'Verify your email address',
            html: htmlContent,
        };

        await transporter.sendMail(mailOptions);
    } catch (error) {
        console.error('Error sending verification email:', error);
    }
}

sendVerificationEmail("ahsann.malik@mail.utoronto.ca", "123456", "Ahsan", "Malik", "token");