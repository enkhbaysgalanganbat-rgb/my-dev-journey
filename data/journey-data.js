/*
 * "Миний аялал" хэсгийн өгөгдөл. Картууд энэ массиваас js/journey.js-ээр үүснэ.
 * demo = js/code-playground.js доторх аюулгүй, урьдчилан бэлдсэн жишээний нэр.
 */
const JOURNEY = [
  {
    id: "html-css",
    num: "01",
    title: { mn: "HTML & CSS", en: "HTML & CSS" },
    desc: {
      mn: "Вэб хуудас яаж бүтдэгийг эндээс анх ойлгосон.",
      en: "This is where I first understood how a web page is built.",
    },
    learned: {
      mn: "HTML ашиглаад хуудасны header, бүтээгдэхүүний карт, footer зэрэг хэсгүүдийг хийж сурсан. CSS холбоод фонт, гарчгийн хэмжээ, картын хэлбэрийг box model ашиглан тохируулсан. Shop.mn сайтын араг ясыг хийхдээ бүтэц ба загвараа тусад нь бичих нь илүү ойлгомжтой гэдгийг мэдсэн.",
      en: "I learned to build the parts of a page with HTML, like the header, product cards and footer. I linked CSS and set the fonts, heading sizes and card shape using the box model. While building the Shop.mn layout, I saw that keeping structure and style separate makes things clearer.",
    },
    example: {
      mn: "Дэлгэц томрох тусам гарчиг томордог.",
      en: "A heading that gets bigger on bigger screens.",
    },
    code: `h1 {
  /* min, preferred, max */
  font-size: clamp(2rem, 6vw, 5rem);
}`,
    explain: {
      mn: "Хэмжээ нь дэлгэцийн 6% байна. Гэхдээ 2rem-ээс жижиг, 5rem-ээс том болохгүй.",
      en: "The size is 6% of the screen, but never smaller than 2rem or bigger than 5rem.",
    },
    demo: "clamp",
  },
  {
    id: "javascript",
    num: "02",
    title: { mn: "JavaScript", en: "JavaScript" },
    desc: {
      mn: "Хуудсыг дарахад хариу өгдөг амьд болгож сурсан.",
      en: "I learned to make a page react when you click things.",
    },
    learned: {
      mn: "Өгөгдлөөс бүтээгдэхүүний картуудыг JavaScript ашиглан үүсгэж, товч дарахад сагсанд нэмдэг болгосон. Бараа хайх, үнээр нь эрэмбэлэх, сагсны нийт дүнг бодохыг хийсэн. Олон товчийг нэг listener ашиглан удирддаг event delegation надад их хэрэгтэй санагдсан.",
      en: "I created product cards from data with JavaScript and made the button add items to the cart. I added search, sorting by price and the cart total. Event delegation, where one listener handles many buttons, felt very useful to me.",
    },
    example: {
      mn: "Кофены үнүүдийг нэмж нийт дүнг олох.",
      en: "Adding up coffee prices.",
    },
    code: `const prices = [5000, 10000, 20000];

const total = prices.reduce(
  (sum, price) => sum + price,
  0
);

console.log(total);`,
    explain: {
      mn: "reduce() массивын тоонуудыг нэг нэгээр нь нэмнэ. 0-ээс эхэлнэ.",
      en: "reduce() adds the numbers one by one, starting from 0.",
    },
    demo: "reduce",
  },
  {
    id: "react",
    num: "03",
    title: { mn: "React", en: "React" },
    desc: {
      mn: "Хуудсыг жижиг хэсгүүдэд хувааж бодох арга.",
      en: "A way of thinking about a page as small pieces.",
    },
    learned: {
      mn: "Сайтаа component болгон хувааж, нэг картыг props ашиглан олон удаа ашигладаг болсон. useState ашиглан сагсны төлөвийг хадгалж, сагс хоосон үед өөр зүйл харуулдаг болгосон. Захиалгын форм хийж, useEffect ашиглан сагсаа хадгалсан.",
      en: "I split the site into components and reused one card many times with props. I kept the cart state with useState and showed something different when the cart was empty. I built an order form and saved the cart with useEffect.",
    },
    example: {
      mn: "Дарах бүрд тоо нэмэгддэг товч.",
      en: "A button that counts clicks.",
    },
    code: `function Counter() {
  const [count, setCount] = useState(0);

  return (
    <button onClick={() => setCount(count + 1)}>
      Clicked {count} times
    </button>
  );
}`,
    explain: {
      mn: "count өөрчлөгдөх бүрд товч дахин зурагдана. Энэ сайт React биш тул энгийн JS-ээр дуурайлгаж харуулж байна.",
      en: "When count changes, the button redraws. This site isn't React, so it's shown with plain JS.",
    },
    demo: "state",
  },
  {
    id: "api",
    num: "04",
    title: { mn: "API ба өгөгдөл", en: "API and data" },
    desc: {
      mn: "Сайт серверээс мэдээлэл авч, илгээдэг болох нь.",
      en: "How a site gets data from a server and sends data back.",
    },
    learned: {
      mn: "Серверээс бараагаа fetch ашиглан татаж, ачаалж байх үед болон алдаа гарсан үед юу харуулахаа хийсэн. POST ашиглан захиалга илгээж, DELETE ашиглан бараа устгаж сурсан. Хайлтыг query параметр ашиглан сервер рүү явуулдаг болгосон.",
      en: "I loaded products from the server with fetch and showed what to display while loading and when there is an error. I learned to send an order with POST and delete a product with DELETE. I made search work by sending a query parameter to the server.",
    },
    example: {
      mn: "GitHub-ээс хэрэглэгчийн мэдээлэл авах.",
      en: "Getting a user from GitHub.",
    },
    code: `async function loadUser(name) {
  try {
    const res = await fetch(
      "https://api.github.com/users/" + name
    );
    if (!res.ok) throw new Error(res.status);
    const user = await res.json();
    console.log(user.login);
  } catch (err) {
    console.log("Error:", err.message);
  }
}`,
    explain: {
      mn: "await хариу иртэл хүлээнэ. Алдаа гарвал catch руу орно. Энд хүсэлтийг дуурайлгаж харуулна.",
      en: "await waits for the answer. If something fails, catch runs. The request is faked here.",
    },
    demo: "fetch",
  },
  {
    id: "json",
    num: "05",
    title: { mn: "JSON ба хадгалалт", en: "JSON and storage" },
    desc: {
      mn: "Хуудсаа хаагаад нээхэд мэдээлэл алга болохгүй байх.",
      en: "Keeping data after the page is closed and opened again.",
    },
    learned: {
      mn: "Сагсаа хөтөч дээр localStorage ашиглан хадгалахдаа JSON.stringify ашиглан текст болгож, JSON.parse ашиглан буцааж уншдаг гэдгийг ойлгосон. Хадгалсан өгөгдөл эвдэрсэн байсан ч сайт эвдрэхгүй байхаар хамгаалж сурсан. Энэ сайтын кофены жагсаалт ч яг ийм аргаар хадгалагдаж байгаа.",
      en: "When saving the cart in localStorage, I learned that JSON.stringify turns it into text and JSON.parse reads it back. I also learned to protect the site so it does not break if the saved data is damaged. The coffee list on this site is saved the same way.",
    },
    example: {
      mn: "Объектыг хадгалаад буцааж унших.",
      en: "Saving an object and reading it back.",
    },
    code: `const supporter = { name: "Bat", cups: 2 };

const text = JSON.stringify(supporter);
localStorage.setItem("demo", text);

const back = JSON.parse(localStorage.getItem("demo"));
console.log(back.cups * 5000);`,
    explain: {
      mn: "localStorage зөвхөн текст хадгалдаг. stringify текст болгоно, parse буцааж объект болгоно.",
      en: "localStorage only keeps text. stringify makes text, parse makes it an object again.",
    },
    demo: "json",
  },
  {
    id: "deploy",
    num: "06",
    title: { mn: "Deploy", en: "Deploy" },
    desc: {
      mn: "Өөрийн компьютер дээр ажилладаг зүйлээ бусдад нээлттэй болгох.",
      en: "Making something that works on my computer open to everyone.",
    },
    learned: {
      mn: "Сайтаа production орчинд гаргахад орчны тохиргоо, health check, аюулгүй байдлын толгойнууд хэрэгтэй гэдгийг мэдсэн. GitHub Actions ашиглан CI pipeline хийж, шалгалт ногоон болсон үед л merge болон deploy хийдэг болгосон. Нууц утгуудыг кодонд биш CI тохиргоонд хадгалах ёстойг ойлгосон.",
      en: "I learned that putting a site into production needs environment settings, a health check and security headers. I made a CI pipeline with GitHub Actions so that merge and deploy only happen when the checks are green. I understood that secret values belong in the CI settings, not in the code.",
    },
    example: {
      mn: "Push хийхэд сайт өөрөө шинэчлэгдэнэ.",
      en: "Pushing updates the site by itself.",
    },
    code: `git add .
git commit -m "Add coffee section"
git push origin main
# Vercel builds & deploys automatically`,
    explain: {
      mn: "add файлуудыг нэмнэ, commit хадгална, push GitHub руу явуулна.",
      en: "add picks the files, commit saves, push sends to GitHub.",
    },
    demo: "deploy",
  },
  {
    id: "a11y",
    num: "07",
    title: { mn: "Хүртээмж", en: "Accessibility" },
    desc: {
      mn: "Сайтыг хүн бүр ашиглаж чаддаг байх.",
      en: "Making a site that everyone can use.",
    },
    learned: {
      mn: "Зураг бүрд alt, товч бүрд ойлгомжтой нэр өгөх ёстойг сурсан. Input бүрийг label-тай холбож, header, main, footer гэх мэт утгатай таг ашиглах нь дэлгэц уншигчид тусалдаг. Мөн текст ба дэвсгэрийн өнгө хангалттай ялгаатай байх ёстой.",
      en: "I learned that every image needs alt text and every button needs a clear name. Linking each input to a label and using meaningful tags like header, main and footer helps screen readers. Text and background colors also need enough contrast.",
    },
    example: {
      mn: "Энэ хуудсыг шалгах.",
      en: "Checking this page.",
    },
    code: `const imgs = document.querySelectorAll("img");
const noAlt = [...imgs].filter(
  (img) => !img.hasAttribute("alt")
);

const h1s = document.querySelectorAll("h1");
console.log(noAlt.length, h1s.length);`,
    explain: {
      mn: "alt-гүй зураг, label-гүй input, h1 хэд байгааг энэ хуудаснаас шалгана.",
      en: "Counts images without alt, inputs without label and h1s on this page.",
    },
    demo: "audit",
  },
];
