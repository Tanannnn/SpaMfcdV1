// II.12.1 — Номын мэдээлэл, зааврын 225–226-р хуудас.
const traditional = {
  en: "Mongolia is a landlocked country in Central Asia, between 41°–52° northern latitude and 87°–119° eastern longitude. It ranks 19th in the world and 7th in Asia by land area. Its average elevation is 1,580 metres, and the highest point reaches 4,374 metres. Mongolia borders China and Russia; its traditional food culture has been influenced by the culinary traditions of neighbouring countries.",
  mn: "Монгол улс нь хойд өргөргийн 41°–52°, зүүн уртрагийн 87°–119°-ийн хооронд, Ази тивийн төв хэсэгт оршдог далайд гарцгүй улс юм. Газар нутгийн хэмжээгээр дэлхийд 19, Ази тивд 7 дугаарт ордог. Далайн түвшнээс дээш дунджаар 1580 м, хамгийн өндөр цэг нь 4374 м. Монгол улс БНХАУ, ОХУ-тай хиллэдэг бөгөөд уламжлалт хоолны соёлд хөрш орнуудын хоолны соёл нөлөөлсөн."
};
export function getBooks() {
  return [
    {
      cover:"./img/books/book-desktop-guidlines.jpg",
      alt:"Guidelines for The Mongolian Food Composition",
      pdf:"./pdf/SOP_Mongolia_V2_No_Blanks.pdf",
      description:{
        en:"In Mongolia, the first food composition table was established and published in 1997. It covered eight groups of foods, including meat, milk, cereals, vegetables, fruits, fats and oils, sugar-containing products and alcoholic products. The first table covered 12 nutrients in 288 products. It was managed by the Ministry of Food, Agriculture and Light Industry and published in hard copy. It had not been updated for more than 20 years.",
        mn:"Монгол Улсад анхны хүнсний найрлагын хүснэгтийг 1997 онд боловсруулж хэвлүүлсэн. Мах, сүү, үр тариа, хүнсний ногоо, жимс, өөх тос, чихэр агуулсан бүтээгдэхүүн, согтууруулах ундаа зэрэг найман бүлгийн 288 бүтээгдэхүүний 12 төрлийн шимт бодисын мэдээллийг багтаасан. Хүнс, хөдөө аж ахуй, хөнгөн үйлдвэрийн яам эрхлэн цаасан хэлбэрээр хэвлүүлсэн уг хүснэгт 20 гаруй жилийн хугацаанд шинэчлэгдээгүй байв."
      }
    },
    {
      cover:"./img/books/book-phone-table.jpg",
      alt:"Food Composition Table for Mongolia",
      pdf:"./pdf/FoodCompositionTableForMongolia20240520.pdf",
      description:{
        en:"This new edition of the Mongolian food composition table is based on systematic data management and international standards and guidelines. Food composition data from the Mongolian University of Life Sciences and research institutions were collected and compiled. The table includes proximate composition, minerals and vitamins, with information on food samples and analytical methods.",
        mn:"Монгол Улсын хүнсний найрлагын хүснэгтийн шинэчилсэн хэвлэл нь өгөгдлийн системтэй менежмент, олон улсын стандарт, удирдамжид тулгуурласан. Монголын Хөдөө аж ахуйн их сургууль болон судалгааны байгууллагын хүнсний найрлагын мэдээллийг цуглуулж нэгтгэсэн. Хүснэгтэд үндсэн шимт бодис, эрдэс бодис, амин дэмийн үзүүлэлт болон дээж, шинжилгээний мэдээллийг тусгасан."
      }
    },
    {cover:"./img/books/book-phone-food.jpg",alt:"Mongolian Traditional Food EN",pdf:"./pdf/foodbook-en.pdf",description:traditional},
    {cover:"./img/books/book-phone-food.jpg",alt:"Mongolian Traditional Food MN",pdf:"./pdf/foodbook-mn.pdf",description:traditional},
  ];
}
