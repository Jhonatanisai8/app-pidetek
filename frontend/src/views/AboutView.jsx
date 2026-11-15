import React from 'react';
import { useNavigation } from '../context/NavigationContext';

export default function AboutView() {
  const { navigateTo } = useNavigation();

  return (
    <div className="w-full flex flex-col bg-surface min-h-screen">
      {/* Editorial Header */}
      <section className="w-full bg-surface-container-lowest px-margin lg:px-margin-desktop py-space-xl border-b border-surface-container-high/40">
        <div className="max-w-4xl mx-auto text-center">
          <span className="font-label-caps text-xs text-secondary uppercase tracking-[0.25em] block mb-2">
            CARLINFRAGANCE
          </span>
          <h1 className="font-display-hero text-3xl lg:text-5xl text-on-surface uppercase mb-4 tracking-tight">
            Nuestra Casa & Filosofía
          </h1>
          <p className="font-body-lg text-on-surface-variant max-w-2xl mx-auto leading-relaxed">
            En el corazón de Lima, CARLINFRAGANCE nació como un atelier de culto para coleccionistas, entusiastas y almas sensibles al arte invisible del perfume.
          </p>
        </div>
      </section>

      {/* Narrative Section */}
      <section className="w-full px-margin lg:px-margin-desktop py-space-2xl max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-desktop items-center mb-space-2xl">
          <div>
            <span className="font-technical-mono text-xs text-secondary uppercase tracking-widest block mb-2">
              Autenticidad Inquebrantable
            </span>
            <h2 className="font-headline-lg text-2xl lg:text-3xl text-on-surface uppercase mb-4">
              Cada Flacon Guarda una Historia Verdadera
            </h2>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed mb-4">
              En un mercado saturado de imitaciones, nuestro compromiso es categórico: solo comercializamos piezas originales procedentes de distribuidoras oficiales en Francia, Italia, España y los Emiratos Árabes.
            </p>
            <p className="font-body-md text-sm text-on-surface-variant leading-relaxed">
              Cada perfume que sale de nuestro Atelier cuenta con número de serie (batch code) verificable en bases de datos globales de cosmética de lujo.
            </p>
          </div>
          <div className="aspect-[4/5] bg-surface-container overflow-hidden border border-surface-container-high">
            <img
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBrc93NX07hPcthlIMIVX3sI4D_6-rPFnqHqSgsbpU1cI6U-XbzSZ1JkLtK5VBiLSa6gzs5ofu2O1KNegR4im5kjCwOSBNd_Lr9dfSTFMMgLcAzysOCP2PIJzimvJMF4ZV9MQHoS2O8HdRze5jEGnP3DoIJSSAurfapg1SVorPavBBcJ5n8aDHFtLp9Nsr-dsj0kVQv5O5l8p0A5KnCy1Th2kcgJ9aryZImaT1-w_aE"
              alt="Atelier Carlinfragance"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* FAQ Matrix */}
        <div className="pt-space-xl border-t border-surface-container-high/40">
          <h3 className="font-headline-lg text-2xl text-on-surface uppercase mb-6 text-center">
            Preguntas Frecuentes
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-surface-container p-5 border border-surface-container-high">
              <h4 className="font-headline-sm text-sm text-on-surface uppercase mb-2">
                ¿Cómo sé que las fragancias son originales?
              </h4>
              <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                Todos los productos vienen sellados en su celofán original de fábrica con holograma, batch code coincidente entre caja y frasco, y garantía escrita de devolución total en caso de cualquier disconformidad.
              </p>
            </div>

            <div className="bg-surface-container p-5 border border-surface-container-high">
              <h4 className="font-headline-sm text-sm text-on-surface uppercase mb-2">
                ¿Cuánto demora el despacho en Lima y provincias?
              </h4>
              <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                En Lima Metropolitana contamos con despacho el mismo día (Same Day) para compras antes de las 2:00 PM. A provincias enviamos vía Olva Courier con seguro de carga (24 a 48 horas).
              </p>
            </div>

            <div className="bg-surface-container p-5 border border-surface-container-high">
              <h4 className="font-headline-sm text-sm text-on-surface uppercase mb-2">
                ¿Puedo recibir asesoría olfativa antes de comprar?
              </h4>
              <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                Sí. Puedes usar nuestro Sommelier Virtual en la página de inicio o escribir directamente a nuestro canal de WhatsApp (+51 987 654 321) donde un especialista te orientará según tus preferencias.
              </p>
            </div>

            <div className="bg-surface-container p-5 border border-surface-container-high">
              <h4 className="font-headline-sm text-sm text-on-surface uppercase mb-2">
                ¿Emiten Factura para empresas?
              </h4>
              <p className="font-body-sm text-xs text-on-surface-variant leading-relaxed">
                Sí, somos empresa formal registrada en SUNAT (CARLIN FRAGANCE S.A.C.). Puedes seleccionar Boleta o Factura con RUC en el paso final del checkout.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-space-2xl pt-space-xl border-t border-surface-container-high/40">
          <button
            onClick={() => navigateTo('catalogo')}
            className="bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase px-8 py-4 tracking-widest hover:bg-on-surface transition-colors font-semibold"
          >
            Explorar Colección de Perfumes →
          </button>
        </div>
      </section>
    </div>
  );
}
