const nodemailer = require("nodemailer"); // Or another email service library
require("dotenv").config();

// @desc    Handle contact form submission
// @route   POST /api/contact
// @access  Public
exports.submitContactForm = async (req, res) => {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
        return res.status(400).json({ message: "All fields are required" });
    }

    // Basic email validation
    if (!/^[^\[s@]+@[^\[s@]+\.[^\[s@]+$/.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
    }

    console.log("Contact Form Submission Received:");
    console.log(`Name: ${name}`);
    console.log(`Email: ${email}`);
    console.log(`Subject: ${subject}`);
    console.log(`Message: ${message}`);

    // --- Optional: Email Sending Logic --- 
    // This requires setting up an email transport (e.g., SMTP, SendGrid, Mailgun)
    // and configuring credentials in .env
    /*
    try {
        // Example using nodemailer with SMTP
        let transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: process.env.SMTP_PORT,
            secure: process.env.SMTP_SECURE === "true", // true for 465, false for other ports
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });

        let mailOptions = {
            from: `"${name}" <${email}>`, // Sender address (might be overridden by service)
            to: process.env.CONTACT_FORM_RECIPIENT, // List of receivers
            replyTo: email,
            subject: `Contact Form: ${subject}`,
            text: message,
            html: `<p>You received a new contact message from:</p>
                   <p><strong>Name:</strong> ${name}</p>
                   <p><strong>Email:</strong> ${email}</p>
                   <p><strong>Subject:</strong> ${subject}</p>
                   <p><strong>Message:</strong></p>
                   <p>${message.replace(/\n/g, "<br>")}</p>`,
        };

        // Send mail with defined transport object
        let info = await transporter.sendMail(mailOptions);
        console.log("Message sent: %s", info.messageId);

        res.status(200).json({ message: "Thank you for your message. It has been sent." });

    } catch (error) {
        console.error("Email Sending Error:", error);
        res.status(500).json({ message: "Failed to send message. Please try again later." });
    }
    */
    // --- End Optional Email Sending Logic ---

    // If not sending email, just return success after logging
    res.status(200).json({ message: "Thank you for your message. We have received it." });
};

