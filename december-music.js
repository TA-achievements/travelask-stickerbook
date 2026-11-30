// Первый трек — 1 декабря, последний — 31 декабря.
// Формат: ["Название", "Исполнитель", "Короткая подпись", "Прямая ссылка (необязательно)"].
(() => {
  const tracks = [
    ["Let It Snow! Let It Snow! Let It Snow!", "Dean Martin", "Заварить чай и встретить первый день зимы."],
    ["Snowman", "Sia", "Зимняя баллада для вечера с гирляндой."],
    ["Звенит январская вьюга", "Нина Бродская", "Зимняя классика из фильма «Иван Васильевич меняет профессию»."],
    ["Jingle Bells", "Bing Crosby & The Andrews Sisters", "Звон бубенцов и повод подпеть с первых нот."],
    ["Зима (Потолок ледяной)", "Эдуард Хиль", "Та самая песня, под которую хочется подпевать про скрипучую дверь."],
    ["Carol of the Bells", "Pentatonix", "Под эту мелодию особенно красиво смотреть на огни в окнах."],
    ["Sleigh Ride", "The Ronettes", "Звон бубенцов и настроение праздничной открытки."],
    ["Кабы не было зимы", "Валентина Толкунова", "Зимний привет из Простоквашино."],
    ["The Christmas Song", "Nat King Cole", "Мягкий голос и кружка какао."],
    ["Once Upon a December", "Liz Callaway", "Вальс из «Анастасии» к окошку с зимней историей."],
    ["Rockin’ Around the Christmas Tree", "Brenda Lee", "Включить, пока мастеришь праздничный декор."],
    ["Winter Wonderland", "Ella Fitzgerald", "Лёгкий свинг под прогулку или каток."],
    ["It’s Beginning to Look a Lot Like Christmas", "Michael Bublé", "Под прогулку между праздничными витринами."],
    ["Have Yourself a Merry Little Christmas", "Judy Garland", "Для тихого вечера между праздничными делами."],
    ["A Holly Jolly Christmas", "Burl Ives", "Короткая песня, после которой хочется улыбнуться."],
    ["Santa Tell Me", "Ariana Grande", "Бодрый фон, пока шуршит упаковочная бумага."],
    ["Feliz Navidad", "José Feliciano", "Новогодний привет с другого конца света."],
    ["River", "Joni Mitchell", "Для тихого вечера с тёплым пледом."],
    ["Last Christmas", "Wham! (George Michael)", "Для тех, кто готов подпевать с первых нот."],
    ["Underneath the Tree", "Kelly Clarkson", "Бодрая песня для дня, когда наряжаешь ёлку."],
    ["Merry Christmas Everyone", "Shakin’ Stevens", "Бодрый праздничный хит, под который трудно усидеть на месте."],
    ["Santa Claus Is Comin’ to Town", "The Jackson 5", "Саундтрек к примерке праздничного наряда."],
    ["Believe", "Josh Groban", "Музыка из «Полярного экспресса»."],
    ["Step Into Christmas", "Elton John", "На одну песню можно отложить дела и потанцевать."],
    ["Christmas Lights", "Coldplay", "Для вечерней прогулки мимо праздничных огней."],
    ["Somewhere in My Memory", "John Williams", "Мелодия из «Один дома»."],
    ["С Новым годом! (Слово пацана) (NЮ Remix)", "Николай Монро", "Разогреваемся перед праздником."],
    ["Новогодняя", "Дискотека Авария", "Включить погромче и подпевать, пока до Нового года остаются считаные дни."],
    ["Снежинка", "Ольга Рождественская", "Песня из «Чародеев» про желание, которое хочется загадать."],
    ["Три белых коня", "Лариса Долина", "Проводить последние дни декабря с музыкой из «Чародеев»."],
    ["Happy New Year", "ABBA", "Под эту песню хочется поднять бокал за всё хорошее, что ждёт в новом году."],
  ];

  const clock = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Moscow", year: "numeric", month: "numeric", day: "numeric",
  });
  const linkFor = ([title, artist, , link]) =>
    link || `https://www.youtube.com/results?search_query=${encodeURIComponent(artist + " " + title)}`;

  function showAdventTrack(day) {
    const link = document.querySelector("#adventMusicLink");
    const track = tracks[day - 1];
    if (!link || !track) return;
    link.href = linkFor(track);
    link.textContent = `♫ ${track[0]} — ${track[1]}`;
    link.hidden = false;
  }

  function renderDailyMusic() {
    const card = document.querySelector("#decemberMusic");
    if (!card) return;
    const history = card.querySelector("details");
    const list = history.querySelector("ol");
    let renderedDay = 0;

    function refresh() {
      const parts = Object.fromEntries(clock.formatToParts().map(part => [part.type, part.value]));
      const day = parts.month === "12" ? Number(parts.day) : 0;
      card.hidden = !day;
      if (!day || day === renderedDay) return;
      renderedDay = day;
      const track = tracks[day - 1];
      card.querySelector("time").dateTime = `${parts.year}-12-${parts.day.padStart(2, "0")}`;
      card.querySelector("time").textContent = `${day} декабря`;
      card.querySelector(".music-track").textContent = track[0];
      card.querySelector(".music-artist").textContent = track[1];
      card.querySelector(".music-note").textContent = track[2];
      card.querySelector(".music-play").href = linkFor(track);
      history.hidden = day === 1;
      list.replaceChildren();
      for (let index = day - 2; index >= 0; index--) {
        const previous = tracks[index];
        const item = document.createElement("li");
        const link = document.createElement("a");
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.href = linkFor(previous);
        link.textContent = `${index + 1} декабря · ${previous[0]} — ${previous[1]}`;
        item.append(link);
        list.append(item);
      }
    }

    refresh();
    setInterval(refresh, 15000);
    window.addEventListener("pageshow", refresh);
    document.addEventListener("visibilitychange", refresh);
  }

  window.STICKERBOOK_MUSIC = { showAdventTrack };
  renderDailyMusic();
})();
