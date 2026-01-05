import axios from "axios";
import { db } from "../../config/db";

export async function createSandboxSeller() {
  const payload = {
    payme_client_key: process.env.PAYME_CLIENT_KEY,

    // PayMe TEST VALUES (required by PayMe)
    seller_first_name: "Test",
    seller_last_name: "Seller",
    seller_social_id: "9999999999",
    seller_birthdate: "01/01/2000",
    seller_social_id_issued: "18/08/1995",
    seller_gender: 0,

    seller_email: "random@paymeservice.com",
    seller_phone: "+9720520000000",
    seller_contact_email: "random@paymeservice.com",
    seller_contact_phone: "+9720520000000",

    seller_bank_code: 54,
    seller_bank_branch: 123,
    seller_bank_account_number: "123456",

    seller_person_business_type: 10010,
    seller_inc: 1,
    seller_inc_code: "123456",
    seller_retail_type: 1,

    seller_description: "Sandbox test seller",
    seller_site_url: "https://example.com",

    seller_address_city: "Tel Aviv",
    seller_address_street: "Kaplan",
    seller_address_street_number: "23",
    seller_address_country: "IL",

    language: "he"
  };

  const response = await axios.post(
    `${process.env.PAYME_BASE_URL}/create-seller`,
    payload,
    { headers: { "Content-Type": "application/json" } }
  );

  const data = response.data;

  // Persist seller
  await db.query(
    `
    INSERT INTO payme_sellers
      (seller_payme_id, status, payload, response)
    VALUES
      ($1, $2, $3, $4)
    `,
    [
      data.seller_payme_id ?? null,
      data.seller_status ?? "pending",
      payload,
      data
    ]
  );

  return data;
}
