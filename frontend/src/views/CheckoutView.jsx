import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import { useNavigation } from '../context/NavigationContext';

export default function CheckoutView() {
  const { cart, subtotal, discount, shippingCost, giftWrapping, giftCost, total, appliedCoupon, clearCart } = useCart();
  const { navigateTo } = useNavigation();

  // Form State
  const [formData, setFormData] = useState({
    email: '',
    firstName: '',
    lastName: '',
    docType: 'DNI',
    docNumber: '',
    phone: '',
    subscribeNewsletter: true,
    deliveryType: 'domicilio', // 'domicilio' | 'boutique'
    department: 'Lima',
    province: 'Lima',
    district: 'Miraflores',
    address: '',
    reference: '',
    paymentMethod: 'yape', // 'yape' | 'tarjeta' | 'transferencia' | 'pagoefectivo'
    invoiceType: 'boleta', // 'boleta' | 'factura'
    ruc: '',
    businessName: '',
    yapeCode: '',
    cardNumber: '',
    cardName: '',
    cardExpiry: '',
    cardCvv: ''
  });

  const [orderCompleted, setOrderCompleted] = useState(null);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (!formData.email || !formData.firstName || !formData.lastName || !formData.docNumber || !formData.phone) {
      alert('Por favor completa todos los campos requeridos para procesar tu orden.');
      return;
    }

    if (formData.deliveryType === 'domicilio' && !formData.address) {
      alert('Por favor ingresa la dirección de entrega.');
      return;
    }

    const orderNumber = `CF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderCompleted({
      orderNumber,
      date: new Date().toLocaleDateString('es-PE'),
      total,
      formData,
      items: [...cart]
    });
    clearCart();
  };

  if (orderCompleted) {
    return (
      <div className="w-full min-h-[80vh] flex items-center justify-center px-margin py-space-2xl bg-surface">
        <div className="max-w-xl w-full bg-surface-container p-8 lg:p-12 border border-secondary text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-secondary/10 text-secondary flex items-center justify-center">
            <span className="material-symbols-outlined text-4xl">check_circle</span>
          </div>
          <span className="font-technical-mono text-xs text-secondary uppercase tracking-[0.25em] block mb-1">
            CARLINFRAGANCE • Lima
          </span>
          <h2 className="font-display-hero text-3xl text-on-surface uppercase mb-3">
            ¡Orden Confirmada con Éxito!
          </h2>
          <p className="font-body-md text-sm text-on-surface-variant mb-6">
            Gracias por tu compra, <strong className="text-on-surface">{orderCompleted.formData.firstName}</strong>. Hemos registrado tu pedido en nuestro Atelier.
          </p>

          <div className="bg-surface-container-lowest p-4 border border-surface-container-high text-left font-technical-mono text-xs mb-6 flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-on-surface-variant uppercase">Nº de Orden:</span>
              <span className="text-secondary font-bold">{orderCompleted.orderNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant uppercase">Monto Total:</span>
              <span className="text-on-surface font-semibold">S/. {orderCompleted.total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant uppercase">Método:</span>
              <span className="text-on-surface uppercase">{orderCompleted.formData.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant uppercase">Comprobante:</span>
              <span className="text-on-surface uppercase">{orderCompleted.formData.invoiceType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant uppercase">Entrega:</span>
              <span className="text-on-surface">
                {orderCompleted.formData.deliveryType === 'domicilio'
                  ? `${orderCompleted.formData.address}, ${orderCompleted.formData.district}`
                  : 'Retiro en Boutique San Isidro'}
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <a
              href={`https://wa.me/51987654321?text=Hola%20Carlinfragance,%20acabo%20de%20realizar%20el%20pedido%20${orderCompleted.orderNumber}%20por%20S/.%20${orderCompleted.total.toFixed(2)}`}
              target="_blank"
              rel="noreferrer"
              className="bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase py-3.5 tracking-widest font-semibold hover:bg-on-surface transition-colors"
            >
              Confirmar por WhatsApp con el Concierge →
            </a>
            <button
              onClick={() => navigateTo('inicio')}
              className="font-technical-mono text-xs text-on-surface-variant hover:text-secondary uppercase"
            >
              Volver a la Página Principal
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex flex-col bg-surface min-h-screen">
      {/* Minimalist Luxury Checkout Header Strip */}
      <section className="w-full bg-surface-container-lowest px-margin lg:px-margin-desktop py-4 border-b border-surface-container-high/40">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2 font-technical-mono text-xs text-on-surface-variant uppercase tracking-widest">
            <button onClick={() => navigateTo('carrito')} className="hover:text-secondary">
              Bolsa
            </button>
            <span>→</span>
            <span className="text-secondary font-bold">Checkout Optimizado Perú</span>
          </div>

          <div className="flex items-center gap-2 font-technical-mono text-xs text-secondary">
            <span className="material-symbols-outlined text-sm">lock</span>
            <span>PROCESAMIENTO SEGURO 256-BIT</span>
          </div>
        </div>
      </section>

      {/* Main Stage: Asymmetric 60 / 40 Split Layout */}
      <section className="w-full px-margin lg:px-margin-desktop py-space-xl flex-1">
        <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-desktop items-start">
          {/* LEFT COLUMN: 60% Form Details (Cols 1-7) */}
          <div className="lg:col-span-7 flex flex-col gap-8">
            {/* STEP 1: Datos Personales & Contacto */}
            <div className="bg-surface-container p-6 border border-surface-container-high">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-surface-container-high">
                <span className="w-6 h-6 flex items-center justify-center bg-secondary text-surface-container-lowest font-technical-mono text-xs font-bold">
                  1
                </span>
                <h3 className="font-label-caps text-xs text-secondary uppercase tracking-[0.2em] font-semibold">
                  Datos Personales & Contacto
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                    Correo Electrónico (para confirmación de despacho) *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    placeholder="ejemplo@correo.pe"
                    className="w-full bg-surface-container-lowest px-3 py-2.5 text-xs font-body-md border border-surface-container-high focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                    Nombres *
                  </label>
                  <input
                    type="text"
                    name="firstName"
                    required
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Tus nombres"
                    className="w-full bg-surface-container-lowest px-3 py-2.5 text-xs font-body-md border border-surface-container-high focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                    Apellidos *
                  </label>
                  <input
                    type="text"
                    name="lastName"
                    required
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Tus apellidos"
                    className="w-full bg-surface-container-lowest px-3 py-2.5 text-xs font-body-md border border-surface-container-high focus:outline-none focus:border-secondary"
                  />
                </div>

                <div>
                  <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                    Documento de Identidad *
                  </label>
                  <div className="flex gap-2">
                    <select
                      name="docType"
                      value={formData.docType}
                      onChange={handleInputChange}
                      className="bg-surface-container-lowest px-2 py-2.5 text-xs font-technical-mono border border-surface-container-high focus:outline-none focus:border-secondary uppercase"
                    >
                      <option value="DNI">DNI</option>
                      <option value="CE">C.E.</option>
                      <option value="RUC">RUC</option>
                    </select>
                    <input
                      type="text"
                      name="docNumber"
                      required
                      value={formData.docNumber}
                      onChange={handleInputChange}
                      placeholder="Número de doc"
                      className="flex-1 bg-surface-container-lowest px-3 py-2.5 text-xs font-technical-mono border border-surface-container-high focus:outline-none focus:border-secondary"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                    Teléfono / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    placeholder="+51 987 654 321"
                    className="w-full bg-surface-container-lowest px-3 py-2.5 text-xs font-body-md border border-surface-container-high focus:outline-none focus:border-secondary"
                  />
                </div>
              </div>
            </div>

            {/* STEP 2: Opciones de Entrega en Perú */}
            <div className="bg-surface-container p-6 border border-surface-container-high">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-surface-container-high">
                <span className="w-6 h-6 flex items-center justify-center bg-secondary text-surface-container-lowest font-technical-mono text-xs font-bold">
                  2
                </span>
                <h3 className="font-label-caps text-xs text-secondary uppercase tracking-[0.2em] font-semibold">
                  Modalidad de Entrega en Perú
                </h3>
              </div>

              {/* Delivery mode radio options */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <label
                  className={`p-4 border cursor-pointer flex items-start gap-3 transition-colors ${
                    formData.deliveryType === 'domicilio'
                      ? 'border-secondary bg-secondary/10'
                      : 'border-surface-container-high bg-surface-container-lowest'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryType"
                    value="domicilio"
                    checked={formData.deliveryType === 'domicilio'}
                    onChange={handleInputChange}
                    className="mt-1 accent-secondary"
                  />
                  <div>
                    <span className="font-label-caps text-xs text-on-surface uppercase block font-semibold">
                      Envío a Domicilio (Perú)
                    </span>
                    <span className="font-body-sm text-xs text-on-surface-variant block mt-0.5">
                      Lima Express 24h • Provincias Olva Courier
                    </span>
                    <span className="font-technical-mono text-[11px] text-secondary mt-1 block">
                      {shippingCost === 0 ? 'ENVÍO GRATUITO' : `S/. ${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                </label>

                <label
                  className={`p-4 border cursor-pointer flex items-start gap-3 transition-colors ${
                    formData.deliveryType === 'boutique'
                      ? 'border-secondary bg-secondary/10'
                      : 'border-surface-container-high bg-surface-container-lowest'
                  }`}
                >
                  <input
                    type="radio"
                    name="deliveryType"
                    value="boutique"
                    checked={formData.deliveryType === 'boutique'}
                    onChange={handleInputChange}
                    className="mt-1 accent-secondary"
                  />
                  <div>
                    <span className="font-label-caps text-xs text-on-surface uppercase block font-semibold">
                      Retiro en Boutique Privada
                    </span>
                    <span className="font-body-sm text-xs text-on-surface-variant block mt-0.5">
                      Av. Conquistadores, San Isidro, Lima
                    </span>
                    <span className="font-technical-mono text-[11px] text-secondary mt-1 block">
                      SIN COSTO ADICIONAL
                    </span>
                  </div>
                </label>
              </div>

              {formData.deliveryType === 'domicilio' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div>
                    <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                      Departamento
                    </label>
                    <select
                      name="department"
                      value={formData.department}
                      onChange={handleInputChange}
                      className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-technical-mono border border-surface-container-high uppercase"
                    >
                      <option value="Lima">Lima</option>
                      <option value="Arequipa">Arequipa</option>
                      <option value="Cusco">Cusco</option>
                      <option value="La Libertad">La Libertad</option>
                      <option value="Piura">Piura</option>
                      <option value="Lambayeque">Lambayeque</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                      Provincia
                    </label>
                    <input
                      type="text"
                      name="province"
                      value={formData.province}
                      onChange={handleInputChange}
                      className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-body-md border border-surface-container-high"
                    />
                  </div>

                  <div>
                    <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                      Distrito
                    </label>
                    <input
                      type="text"
                      name="district"
                      value={formData.district}
                      onChange={handleInputChange}
                      placeholder="Ej. Miraflores"
                      className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-body-md border border-surface-container-high"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                      Dirección Exacta (Calle, Av, Número, Dpto) *
                    </label>
                    <input
                      type="text"
                      name="address"
                      required={formData.deliveryType === 'domicilio'}
                      value={formData.address}
                      onChange={handleInputChange}
                      placeholder="Av. Pardo 450, Dpto 802"
                      className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-body-md border border-surface-container-high"
                    />
                  </div>

                  <div>
                    <label className="font-technical-mono text-[11px] text-on-surface-variant uppercase block mb-1">
                      Referencia
                    </label>
                    <input
                      type="text"
                      name="reference"
                      value={formData.reference}
                      onChange={handleInputChange}
                      placeholder="Frente al parque..."
                      className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-body-md border border-surface-container-high"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* STEP 3: Métodos de Pago Seguros Locales */}
            <div className="bg-surface-container p-6 border border-surface-container-high">
              <div className="flex items-center gap-2 mb-4 pb-3 border-b border-surface-container-high">
                <span className="w-6 h-6 flex items-center justify-center bg-secondary text-surface-container-lowest font-technical-mono text-xs font-bold">
                  3
                </span>
                <h3 className="font-label-caps text-xs text-secondary uppercase tracking-[0.2em] font-semibold">
                  Método de Pago Seguro
                </h3>
              </div>

              {/* Payment selector tabs */}
              <div className="flex flex-col gap-3">
                {/* 1. YAPE / PLIN */}
                <div className="border border-surface-container-high bg-surface-container-lowest">
                  <label className="p-4 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="yape"
                        checked={formData.paymentMethod === 'yape'}
                        onChange={handleInputChange}
                        className="accent-secondary"
                      />
                      <div>
                        <span className="font-label-caps text-xs text-on-surface uppercase font-semibold block">
                          Yape / Plin (Confirmación Inmediata)
                        </span>
                        <span className="font-technical-mono text-[11px] text-on-surface-variant">
                          Escanea el código QR o transfiere al número directo
                        </span>
                      </div>
                    </div>
                    <span className="bg-surface-container px-2 py-1 text-secondary font-technical-mono text-xs font-bold">
                      YAPE / PLIN
                    </span>
                  </label>

                  {formData.paymentMethod === 'yape' && (
                    <div className="p-4 border-t border-surface-container-high bg-surface-container-low flex flex-col sm:flex-row items-center gap-6">
                      {/* Stylized QR representation */}
                      <div className="w-32 h-32 bg-surface-container-lowest p-2 border border-secondary flex flex-col items-center justify-center text-center">
                        <span className="material-symbols-outlined text-4xl text-secondary">
                          qr_code_2
                        </span>
                        <span className="font-technical-mono text-[9px] text-on-surface-variant uppercase mt-1">
                          Yape / Plin QR
                        </span>
                      </div>
                      <div className="flex-1 font-technical-mono text-xs text-on-surface-variant">
                        <p className="text-on-surface font-semibold mb-1">
                          Número oficial de recepción: <span className="text-secondary text-sm">987 654 321</span>
                        </p>
                        <p className="mb-2">Titular: CARLIN FRAGANCE S.A.C. (RUC 20608945123)</p>
                        <div>
                          <label className="block text-[11px] mb-1 uppercase">
                            Código de Operación o Aprobación:
                          </label>
                          <input
                            type="text"
                            name="yapeCode"
                            value={formData.yapeCode}
                            onChange={handleInputChange}
                            placeholder="Ej. 859341"
                            className="bg-surface-container px-3 py-1.5 text-xs text-on-surface border border-surface-container-high w-48 font-technical-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2. Tarjeta de Crédito / Débito */}
                <div className="border border-surface-container-high bg-surface-container-lowest">
                  <label className="p-4 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="tarjeta"
                        checked={formData.paymentMethod === 'tarjeta'}
                        onChange={handleInputChange}
                        className="accent-secondary"
                      />
                      <div>
                        <span className="font-label-caps text-xs text-on-surface uppercase font-semibold block">
                          Tarjeta de Crédito o Débito
                        </span>
                        <span className="font-technical-mono text-[11px] text-on-surface-variant">
                          Visa, Mastercard, American Express, Diners
                        </span>
                      </div>
                    </div>
                    <span className="text-secondary text-xs font-technical-mono">VISA / MC / AMEX</span>
                  </label>

                  {formData.paymentMethod === 'tarjeta' && (
                    <div className="p-4 border-t border-surface-container-high bg-surface-container-low grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="sm:col-span-2">
                        <label className="font-technical-mono text-[10px] text-on-surface-variant uppercase block mb-1">
                          Número de Tarjeta
                        </label>
                        <input
                          type="text"
                          name="cardNumber"
                          value={formData.cardNumber}
                          onChange={handleInputChange}
                          placeholder="•••• •••• •••• ••••"
                          className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-technical-mono border border-surface-container-high"
                        />
                      </div>
                      <div>
                        <label className="font-technical-mono text-[10px] text-on-surface-variant uppercase block mb-1">
                          Vencimiento (MM/AA)
                        </label>
                        <input
                          type="text"
                          name="cardExpiry"
                          value={formData.cardExpiry}
                          onChange={handleInputChange}
                          placeholder="12/28"
                          className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-technical-mono border border-surface-container-high"
                        />
                      </div>
                      <div>
                        <label className="font-technical-mono text-[10px] text-on-surface-variant uppercase block mb-1">
                          Código CVV
                        </label>
                        <input
                          type="password"
                          name="cardCvv"
                          maxLength={4}
                          value={formData.cardCvv}
                          onChange={handleInputChange}
                          placeholder="•••"
                          className="w-full bg-surface-container-lowest px-3 py-2 text-xs font-technical-mono border border-surface-container-high"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {/* 3. Transferencia Bancaria Directa */}
                <div className="border border-surface-container-high bg-surface-container-lowest">
                  <label className="p-4 flex items-center justify-between cursor-pointer">
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="transferencia"
                        checked={formData.paymentMethod === 'transferencia'}
                        onChange={handleInputChange}
                        className="accent-secondary"
                      />
                      <div>
                        <span className="font-label-caps text-xs text-on-surface uppercase font-semibold block">
                          Transferencia Bancaria Directa
                        </span>
                        <span className="font-technical-mono text-[11px] text-on-surface-variant">
                          BCP, BBVA o Interbank con CCI
                        </span>
                      </div>
                    </div>
                    <span className="text-secondary text-xs font-technical-mono">BCP / BBVA</span>
                  </label>

                  {formData.paymentMethod === 'transferencia' && (
                    <div className="p-4 border-t border-surface-container-high bg-surface-container-low font-technical-mono text-xs">
                      <div className="bg-surface-container-lowest p-3 border border-surface-container-high flex flex-col gap-1.5">
                        <p><strong className="text-secondary">BCP Soles:</strong> 193-94827104-0-82</p>
                        <p><strong className="text-secondary">CCI:</strong> 002-193009482710408214</p>
                        <p className="text-on-surface-variant text-[11px]">Titular: CARLIN FRAGANCE S.A.C.</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Facturación: Boleta vs Factura */}
              <div className="mt-6 pt-4 border-t border-surface-container-high">
                <span className="font-technical-mono text-xs text-secondary uppercase tracking-widest block mb-2">
                  Tipo de Comprobante de Pago Electrónico
                </span>
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer font-technical-mono text-xs uppercase">
                    <input
                      type="radio"
                      name="invoiceType"
                      value="boleta"
                      checked={formData.invoiceType === 'boleta'}
                      onChange={handleInputChange}
                      className="accent-secondary"
                    />
                    <span>Boleta de Venta</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer font-technical-mono text-xs uppercase">
                    <input
                      type="radio"
                      name="invoiceType"
                      value="factura"
                      checked={formData.invoiceType === 'factura'}
                      onChange={handleInputChange}
                      className="accent-secondary"
                    />
                    <span>Factura (con RUC)</span>
                  </label>
                </div>

                {formData.invoiceType === 'factura' && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-surface-container-lowest border border-surface-container-high">
                    <div>
                      <label className="font-technical-mono text-[10px] text-on-surface-variant uppercase block mb-1">
                        RUC (11 dígitos)
                      </label>
                      <input
                        type="text"
                        name="ruc"
                        value={formData.ruc}
                        onChange={handleInputChange}
                        placeholder="20XXXXXXXXX"
                        className="w-full bg-surface-container px-3 py-2 text-xs font-technical-mono border border-surface-container-high"
                      />
                    </div>
                    <div>
                      <label className="font-technical-mono text-[10px] text-on-surface-variant uppercase block mb-1">
                        Razón Social
                      </label>
                      <input
                        type="text"
                        name="businessName"
                        value={formData.businessName}
                        onChange={handleInputChange}
                        placeholder="Nombre de la empresa"
                        className="w-full bg-surface-container px-3 py-2 text-xs font-body-md border border-surface-container-high"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Action CTA */}
            <button
              type="submit"
              className="bg-secondary text-surface-container-lowest font-label-caps text-xs uppercase py-4 px-8 tracking-[0.2em] hover:bg-on-surface transition-colors font-semibold flex items-center justify-center gap-2"
            >
              <span>Confirmar Pedido y Proceder al Pago</span>
              <span className="material-symbols-outlined text-[18px]">verified</span>
            </button>
          </div>

          {/* RIGHT COLUMN: 40% Order Summary Sticky Sidebar (Cols 8-12) */}
          <div className="lg:col-span-5 flex flex-col gap-6 sticky top-28">
            <div className="bg-surface-container p-6 border border-surface-container-high">
              <h3 className="font-label-caps text-xs text-secondary uppercase tracking-[0.25em] mb-4 font-semibold">
                Resumen de tu Selección
              </h3>

              {/* Line Items */}
              <div className="divide-y divide-surface-container-high/60 max-h-60 overflow-y-auto pr-1 mb-4">
                {cart.map((item) => (
                  <div key={item.cartId} className="py-3 flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-14 object-cover bg-surface-container-lowest border border-surface-container-high"
                    />
                    <div className="flex-1">
                      <span className="font-technical-mono text-[9px] text-secondary uppercase tracking-widest block">
                        {item.brand}
                      </span>
                      <h4 className="font-headline-sm text-xs text-on-surface uppercase line-clamp-1">
                        {item.name}
                      </h4>
                      <span className="font-technical-mono text-[10px] text-on-surface-variant">
                        {item.size} • Cant: {item.quantity}
                      </span>
                    </div>
                    <span className="font-price-editorial text-xs text-on-surface font-semibold">
                      S/. {(item.price * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Ledger Breakdown */}
              <div className="flex flex-col gap-2.5 font-technical-mono text-xs py-3 border-y border-surface-container-high">
                <div className="flex justify-between">
                  <span className="text-on-surface-variant uppercase">Subtotal</span>
                  <span className="text-on-surface">S/. {subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-secondary">
                    <span>Descuento ({appliedCoupon?.code})</span>
                    <span>- S/. {discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-on-surface-variant uppercase">Envío</span>
                  <span className="text-on-surface">
                    {shippingCost === 0 ? (
                      <span className="text-secondary font-bold">GRATIS</span>
                    ) : (
                      `S/. ${shippingCost.toFixed(2)}`
                    )}
                  </span>
                </div>
                {giftWrapping.enabled && (
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant uppercase">Empaque de Regalo</span>
                    <span className="text-on-surface">S/. {giftCost.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Total Row */}
              <div className="flex justify-between items-baseline pt-4">
                <span className="font-headline-sm text-sm text-on-surface uppercase">
                  Total Final
                </span>
                <span className="font-display-hero text-2xl text-secondary font-bold">
                  S/. {total.toFixed(2)}
                </span>
              </div>

              {/* Olfactory Guarantee Seal */}
              <div className="mt-6 p-4 bg-surface-container-lowest border border-secondary/30 flex items-center gap-3">
                <span className="material-symbols-outlined text-secondary text-2xl">
                  verified
                </span>
                <div className="text-[11px] font-technical-mono text-on-surface-variant leading-tight">
                  <strong className="text-on-surface block uppercase">Garantía Carlinfragance</strong>
                  100% de autenticidad respaldada por número de lote oficial y batch code trazable.
                </div>
              </div>
            </div>
          </div>
        </form>
      </section>
    </div>
  );
}
