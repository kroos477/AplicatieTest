import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Traduceri
const resources = {
  en: {
    translation: {
      "welcome": "Welcome to CarWin!",
      "view_cars": "View Available Cars",
      "popular_cars": "Popular Cars",
      "no_cars": "No cars available at the moment.",
      "list_car_title": "List a Car",
      "make": "Make",
      "model": "Model",
      "year": "Year",
      "mileage": "Mileage (km)",
      "fuel": "Fuel",
      "ticket_price": "Ticket Price (RON)",
      "ticket_count": "Number of Tickets",
      "image_url": "Image URL (optional)",
      "video_url": "Video URL (optional)",
      "list_button": "List Car",
      "cars_title": "Available Cars",
      "no_cars_filtered": "No cars available based on your filters.",
      "filter_make": "Make",
      "filter_year": "Year",
      "filter_price_max": "Max Ticket Price (RON)",
      "sort": "Sort",
      "sort_newest": "Newest",
      "sort_oldest": "Oldest",
      "sort_price_asc": "Ticket Price: Low to High",
      "sort_price_desc": "Ticket Price: High to Low",
      "profile_title": "User Profile",
      "name": "Name",
      "email": "Email",
      "role": "Role",
      "badges": "Badges",
      "no_badges": "No badges earned yet.",
    },
  },
  ro: {
    translation: {
      "welcome": "Bun venit la CarWin!",
      "view_cars": "Vezi Mașinile Disponibile",
      "popular_cars": "Mașini Populare",
      "no_cars": "Nu există mașini disponibile momentan.",
      "listcar_title": "Listează o Mașină",
      "make": "Marcă",
      "model": "Model",
      "year": "An",
      "mileage": "Kilometraj (km)",
      "fuel": "Combustibil",
      "ticket_price": "Preț Bilet (RON)",
      "ticket_count": "Număr Bilete",
      "image_url": "URL Imagine (opțional)",
      "video_url": "URL Video (opțional)",
      "list_button": "Listează Mașina",
      "cars_title": "Mașini Disponibile",
      "no_cars_filtered": "Nu există mașini disponibile conform filtrelor.",
      "filter_make": "Marcă",
      "filter_year": "An",
      "filter_price_max": "Preț Bilet Maxim (RON)",
      "sort": "Sortează",
      "sort_newest": "Cele mai noi",
      "sort_oldest": "Cele mai vechi",
      "sort_price_asc": "Preț Bilet: Crescător",
      "sort_price_desc": "Preț Bilet: Descrescător",
      "profile_title": "Profil Utilizator",
      "name": "Nume",
      "email": "Email",
      "role": "Rol",
      "badges": "Badge-uri",
      "no_badges": "Niciun badge câștigat încă.",
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;