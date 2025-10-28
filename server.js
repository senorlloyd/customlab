import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

const app = express();

// parse JSON bodies
app.use(express.json());

// allow frontend (Vite dev server) to call this backend
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

// POST /api/contact receives { name, email, message }
app.post("/api/contact", async (req, res) => {
    const { name, email, message } = req.body;

    // basic validation
    if (!name || !email || !message) {
        return res.status(400).json({ ok: false, error: "Missing fields" });
    }

    try {
        // create a nodemailer transporter using Gmail
        const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        });

        // email that will go to you
        const mailOptions = {
        from: `"CTE Custom Lab Contact Form" <${process.env.EMAIL_USER}>`,
        to: process.env.TO_EMAIL, // where you receive it
        subject: `New message from ${name}`,
        text: `
    You got a new contact form submission.

    Name: ${name}
    Email: ${email}

    Message:
    ${message}
        `.trim(),
        replyTo: email, // so hitting "Reply" in Gmail goes to the customer
        };

        // send the email
        await transporter.sendMail(mailOptions);

        // tell the frontend it worked
        return res.json({ ok: true });
    } catch (err) {
        console.error("Error sending email:", err);
        return res.status(500).json({ ok: false, error: "Email failed" });
    }
});

app.post("/api/quote", async (req, res) => {
    const {
        garment,
        placement,
        quantity,
        artworkFile,
        artworkTransform,
        priceEstimate,
        notes,
        customer,
        timestamp,
    } = req.body || {};

    // basic validation
    if (
        !customer?.name ||
        !customer?.email ||
        (!customer?.shippingAddress && !customer?.localPickup) ||
        !garment ||
        !placement ||
        !quantity
    ) {
        return res.status(400).json({ ok: false, error: "Missing required fields" });
    }

    try {
        const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
        });

        // build a nice readable email for you
        const mailOptions = {
        from: `"CTE Custom Lab Quote Request" <${process.env.EMAIL_USER}>`,
        to: process.env.TO_EMAIL,
        subject: `Quote Request from ${customer.name} (${customer.email})`,
        text: `
    New quote request from the customizer.

    Submitted at: ${timestamp}

    Customer Info:
    - Name: ${customer.name}
    - Email: ${customer.email}
    - Shipping Address: ${customer.shippingAddress || "(local pickup)"}
    - Local Pickup: ${customer.localPickup ? "Yes" : "No"}

    Order Details:
    - Garment Type: ${garment}
    - Placement: ${placement}
    - Quantity: ${quantity}
    - Notes from customer: ${notes || "(none)"}

    Artwork:
    - Uploaded file name: ${artworkFile || "(no file name?)"}
    - Transform (x,y,width,height,rotation):
    x=${artworkTransform?.x}, y=${artworkTransform?.y},
    w=${artworkTransform?.width}, h=${artworkTransform?.height},
    rot=${artworkTransform?.rotation}

    Price:
    - Estimated total shown to customer: $${priceEstimate}

    Please follow up with final pricing + payment instructions.
        `.trim(),
        replyTo: customer.email, // so you can just hit "Reply"
        };

        await transporter.sendMail(mailOptions);

        return res.json({ ok: true });
    } catch (err) {
        console.error("Error sending quote email:", err);
        return res.status(500).json({ ok: false, error: "Email failed" });
    }
});

const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Contact form server running on http://localhost:${PORT}`);
});


