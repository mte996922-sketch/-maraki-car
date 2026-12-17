/** Generated photography for the BYD Seagull showroom (returned by the image service). */
export const IMAGES = {
  hero: "https://dala-prod-public-storage.s3.eu-west-1.amazonaws.com/generated-images/3bc673da-0fb6-45e8-99bf-6f06483ca588/hero-seagull-addis-e66c92b4-1797535678876.webp",
  front:
    "https://dala-prod-public-storage.s3.eu-west-1.amazonaws.com/generated-images/3bc673da-0fb6-45e8-99bf-6f06483ca588/seagull-front-studio-2164b986-1797535674680.webp",
  rear: "https://dala-prod-public-storage.s3.eu-west-1.amazonaws.com/generated-images/3bc673da-0fb6-45e8-99bf-6f06483ca588/seagull-rear-side-f526704f-1797535680007.webp",
  interior:
    "https://dala-prod-public-storage.s3.eu-west-1.amazonaws.com/generated-images/3bc673da-0fb6-45e8-99bf-6f06483ca588/seagull-interior-8a724d9e-1797535684227.webp",
  charging:
    "https://dala-prod-public-storage.s3.eu-west-1.amazonaws.com/generated-images/3bc673da-0fb6-45e8-99bf-6f06483ca588/seagull-charging-06b8c3a4-1797535685879.webp",
  variant:
    "https://dala-prod-public-storage.s3.eu-west-1.amazonaws.com/generated-images/3bc673da-0fb6-45e8-99bf-6f06483ca588/seagull-blue-variant-c31fa5b8-1797535690111.webp",
  handover:
    "https://dala-prod-public-storage.s3.eu-west-1.amazonaws.com/generated-images/3bc673da-0fb6-45e8-99bf-6f06483ca588/key-handover-dealership-a3015580-1797535691511.webp",
} as const;

export const SEED_VEHICLE = {
  id: "veh-seagull",
  model: "BYD Seagull",
  trim: "Comfort 38 kWh",
  price: 2950000,
  batteryKwh: 38,
  rangeKm: 405,
  motorKw: 55,
  topSpeedKmh: 130,
  chargeMinutes: 40,
  seats: 5,
  stock: 6,
  images: [IMAGES.front, IMAGES.rear, IMAGES.interior, IMAGES.charging, IMAGES.variant],
  colors: [
    { key: "color_white", hex: "#F3F4F1" },
    { key: "color_blue", hex: "#A9C6DC" },
    { key: "color_gray", hex: "#8C9195" },
  ],
};

export const BANKS = ["bank_cbe", "bank_awash", "bank_dashen", "bank_abyssinia", "bank_wegagen"];

export const LOAN_TERMS = [12, 24, 36, 48, 60];

export interface ClauseCtx {
  contractNo: string;
  customerName: string;
  customerPhone: string;
  customerNationalId: string;
  customerAddress: string;
  vehicleLabel: string;
  price: number;
  downPayment: number;
  loanAmount: number;
  loanTermMonths: number;
  monthly: number;
  bank: string;
  contractDate: string;
  dueDate: string;
  etb: (n: number) => string;
  date: (iso: string) => string;
}

export interface Clause {
  heading: string;
  body: string[];
}

export function contractClauses(lang: "am" | "en", c: ClauseCtx): Clause[] {
  const isAm = lang === "am";
  const title = {
    parties: isAm ? "1. ወገኖች" : "1. Parties",
    vehicle: isAm ? "2. የተሽከርካሪው መለያ" : "2. Vehicle details",
    finance: isAm ? "3. ዋጋና የክፍያ ዝርዝር" : "3. Price and payment",
    schedule: isAm ? "4. የብድር መመለሻ መርሃ ግብር" : "4. Repayment schedule",
    obligations: isAm ? "5. የወገኖች ግዴታዎች" : "5. Obligations of the parties",
    delivery: isAm ? "6. የማድረሻ ጊዜና ሁኔታ" : "6. Delivery terms",
    closing: isAm ? "7. ውል ማጠናቀቅ" : "7. Completion and disputes",
  };

  return [
    {
      heading: title.parties,
      body: isAm
        ? [
            `ሻጭ፦ MARAKI Import & Export (ዳላ ገበያ)፣ ቦሌ ሮድ፣ አዲስ አበባ። ስልክ 0952 867 007።`,
            `ገዢ፦ ${c.customerName}፣ መታወቂያ ቁጥር ${c.customerNationalId}፣ ስልክ ${c.customerPhone}፣ አድራሻ ${c.customerAddress}።`,
            `የውል ቁጥር ${c.contractNo}፣ የተዘጋጀበት ቀን ${c.date(c.contractDate)}።`,
          ]
        : [
            `Seller: MARAKI Import & Export (Dala Gebeya), Bole Road, Addis Ababa. Tel. 0952 867 007.`,
            `Buyer: ${c.customerName}, national ID ${c.customerNationalId}, phone ${c.customerPhone}, address ${c.customerAddress}.`,
            `Contract number ${c.contractNo}, prepared on ${c.date(c.contractDate)}.`,
          ],
    },
    {
      heading: title.vehicle,
      body: isAm
        ? [
            `ሻጭ ለገዢው አዲስ ${c.vehicleLabel} የሚባል ኤሌክትሪክ መኪና ለመሸጥ ተስማምቷል።`,
            `መኪናው አዲስ፣ ያልተጠቀመበትና ሙሉ የፋብሪካ ዋስትና ያለው ነው። የቀለምና የውስጥ ዝርዝሩ በማመልከቻው ላይ እንደተመረጠው ይሆናል።`,
          ]
        : [
            `The seller agrees to sell and the buyer agrees to buy one new electric vehicle: ${c.vehicleLabel}.`,
            `The vehicle is new, unused and carries the full manufacturer warranty. Colour and trim follow the buyer selection on the application.`,
          ],
    },
    {
      heading: title.finance,
      body: isAm
        ? [
            `የመኪናው ሙሉ ዋጋ፦ ${c.etb(c.price)}።`,
            `የመጀመሪያ ክፍያ፦ ${c.etb(c.downPayment)}።`,
            `የሚቀረው የብድር መጠን፦ ${c.etb(c.loanAmount)}፣ በ${c.loanTermMonths} ወራት ውስጥ በወርሃዊ ${c.etb(c.monthly)} ይከፈላል።`,
            `ክፍያው በ${c.bank} በኩል ይፈጸማል። የወለድ መጠኑ በባንኩ ይወሰናል፤ በዚህ ውል ላይ የተመለከተው ግምት ነው።`,
          ]
        : [
            `Full vehicle price: ${c.etb(c.price)}.`,
            `Down payment paid by the buyer: ${c.etb(c.downPayment)}.`,
            `Remaining financed amount: ${c.etb(c.loanAmount)}, repayable over ${c.loanTermMonths} months at ${c.etb(c.monthly)} per month.`,
            `Payments are made through ${c.bank}. The interest rate is set by the bank; the amount shown here is the agreed estimate.`,
          ],
    },
    {
      heading: title.schedule,
      body: isAm
        ? [
            `የመጀመሪያ ክፍያው ውሉ ከተፈረመበት ቀን ጀምሮ በ7 ቀናት ውስጥ ይከፈላል።`,
            `ቀሪው ክፍያ በየወሩ ከቀኑ 5 ቀናት ውስጥ ይከፈላል። የመጨረሻው ክፍያ ከመኪናው ማስረከብ በፊት ይጠናቀቃል።`,
            `የተከፈለ ክፍያ ሁሉ በዳሽቦርድ ላይ በራስ-ሰር ይመዘገባል።`,
          ]
        : [
            `The down payment is due within 7 days of the contract date.`,
            `Instalments are due within the first 5 days of each month. The final instalment is settled before handover.`,
            `Every recorded payment appears automatically in the buyer dashboard.`,
          ],
    },
    {
      heading: title.obligations,
      body: isAm
        ? [
            `የሻጭ ግዴታ፦ መኪናውን በተስማማው ሁኔታ ማቅረብ፣ የሰነዶች ማጠናቀቅና በየደረጃው መረጃ መስጠት።`,
            `የገዢ ግዴታ፦ ትክክለኛ መረጃና ሰነድ ማቅረብ፣ የተስማማውን ክፍያ በሰዓቱ መፈጸምና መኪናውን በተስማማው ቀን መረከብ።`,
            `የገዢው መረጃ በሻጩ ሲስተም ውስጥ በሚስጥር ይያዛል፤ ለሦስተኛ ወገን አይላክም።`,
          ]
        : [
            `Seller obligations: supply the vehicle as agreed, complete all paperwork and share status updates at every stage.`,
            `Buyer obligations: provide accurate information and documents, pay the agreed amounts on time and collect the vehicle on the agreed date.`,
            `The buyer data is held confidentially inside the seller system and is never shared with third parties.`,
          ],
    },
    {
      heading: title.delivery,
      body: isAm
        ? [
            `መኪናው ከዚህ ውል መፈረም ቀን ጀምሮ በ60 ቀናት ውስጥ ይደርሳል። የመጨረሻው ቀን ${c.date(c.dueDate)} ነው።`,
            `በማድረሻ ሂደት ላይ መዘግየት ካለ ሻጩ በመተግበሪያው ላይ ማሳወቂያ ይልካል።`,
            `መኪናው ሲረከብ በሁለቱም ወገን ማረጋገጫ ተመዝግቦ ደረጃው "ተረክቧል" ይሆናል።`,
          ]
        : [
            `The vehicle is delivered within 60 days from the signature date of this contract. The final delivery date is ${c.date(c.dueDate)}.`,
            `If delivery is delayed, the seller sends a notification inside the app.`,
            `Handover is confirmed by both parties and the status moves to "Delivered".`,
          ],
    },
    {
      heading: title.closing,
      body: isAm
        ? [
            `ይህ ውል በሁለቱም ወገን ዲጂታል ፊርማ ሲፈረም በሥራ ላይ ይውላል። የፊርማው ጊዜና ቀን በሲስተሙ ይመዘገባል።`,
            `ማንኛውም አለመግባባት በመጀመሪያ በወገኖች መካከል በውይይት ይፈታል፤ ካልተፈታ በኢትዮጵያ ሕግ መሠረት ይታያል።`,
            `የዚህ ውል ቅጂ በገዢው ዳሽቦርድ ላይ ሁልጊዜ ይገኛል።`,
          ]
        : [
            `This contract takes effect once both parties sign digitally. The signature timestamp is recorded by the system.`,
            `Any dispute is first resolved through discussion between the parties; otherwise it is handled under the laws of Ethiopia.`,
            `A copy of this contract is always available in the buyer dashboard.`,
          ],
    },
  ];
}