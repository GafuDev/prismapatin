import PageHero from "../../../components/layout/PageHero";
import ContactForm from "../../../components/ui/ContactForm";

export default function ContactoPage() {
  return (
    <div className="pb-24">
      <PageHero
        title="Contáctanos"
        subtitle="¿Tienes dudas? Estamos aquí para ayudarte a resolverlas y darte la bienvenida al club."
        breadcrumb={[{ name: "Contacto", href: "/contacto" }]}
      />

      <section className="max-w-7xl mx-auto px-6 md:px-12 py-16 text-center">
        <div className="bg-white rounded-4xl p-8 md:p-12 shadow-xl shadow-black/5 border border-gray-50 max-w-4xl mx-auto space-y-12">
          <div className="space-y-4">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center text-green-500 mx-auto">
              <svg
                className="w-8 h-8"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <h2 className="text-3xl font-bold text-main-black">Escríbenos</h2>
            <p className="text-main-gray max-w-md mx-auto">
              Completa el siguiente formulario y nos pondremos en contacto contigo en menos de 24
              horas.
            </p>
          </div>

          <ContactForm />
        </div>
      </section>
    </div>
  );
}
