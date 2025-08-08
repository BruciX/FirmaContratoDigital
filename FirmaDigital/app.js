const seccionFormularios = document.querySelector(".formularios")
const botonGenerarContrato = document.getElementById("generar")


const formularios = seccionFormularios.querySelectorAll('form')

    formularios.forEach( function (formulario){
    const canvas = formulario.querySelector('.canvas')

    if(canvas){
        const ctx = canvas.getContext('2d')
        let path = []
        let firmaActiva = false;

        function getCoordinates(event){
            const isTouch = event.touches && event.touches.length > 0;
            const point = isTouch ? event.touches[0] : event;
            return {
                x: point.clientX - canvas.getBoundingClientRect().left,
                y: point.clientY - canvas.getBoundingClientRect().top,
            }
        }

        function iniciarFirma(event){
            event.preventDefault();
            firmaActiva = true;
            ctx.beginPath();
            const {x,y} = getCoordinates(event);
            path.push({x,y});
            ctx.moveTo(x,y)
        }

        function dibujarFirma(event){
            if (!firmaActiva) return;
            event.preventDefault();
            const {x,y} = getCoordinates(event);
            path.push({x,y});
            ctx.lineTo(x,y);
            ctx.stroke();
        }

        function finalizarFirma(event){
            event.preventDefault();
            firmaActiva = false
        }

        const botonLimpiar = formulario.querySelector('[data-action="limpiar"]');
        if(botonLimpiar){
            botonLimpiar.addEventListener('click', function (e){
                e.preventDefault();
                ctx.clearRect(0,0, canvas.width, canvas.height);
                path = []
            })
        }

        canvas.addEventListener('mousedown',iniciarFirma);
        canvas.addEventListener('mousemove', dibujarFirma);
        canvas.addEventListener('mouseup',finalizarFirma);
        canvas.addEventListener('mouseout', finalizarFirma);

        canvas.addEventListener('touchstart',iniciarFirma);
        canvas.addEventListener('touchmove',dibujarFirma);
        canvas.addEventListener('touchend',finalizarFirma);
        canvas.addEventListener('touchcancel',finalizarFirma)
        
        }

    
    });

    function formatearFecha(fecha){
        const meses = ["Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
            "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"]

        const fechaObj = new Date(fecha);
        const dia = fechaObj.getDate()+1;
        const mes = meses[fechaObj.getMonth()];
        const anio = fechaObj.getFullYear();

        return {dia,mes, anio}
    }

    function validarFormulario(formulario){
        const inputs = formulario.querySelectorAll('input');
        let esValido = true

        inputs.forEach(input =>{
            const valor = input.value.trim()
            const placeholder = input.placeholder.toLowerCase();

            if(valor === ''){
                input.style.border = '2px solid red'
                esValido = false;
                return
            }

            if (placeholder === 'dni' && !/^\d{8}$/.test(valor)){
                input.style.border = '2px solid red'
                esValido = false;
                return
            }

            if (placeholder === 'celular'&& !/^\d{9}$/.test(valor)){
                input.style.border = '2px solid red'
                esValido = false;
                return
            }
            if (['nombre', 'direccion', 'distrito', 'provincia'].includes(placeholder)
                &&!/^[a-zA-Z\sáéíóúÁÉÍÓÚñÑ.,0-9\-]+$/.test(valor)){
                input.style.border = '2px solid red'
                esValido = false;
                return
            }
            if (placeholder === 'renta' && isNaN(Number(valor))){
                input.style.border = '2px solid red'
                esValido = false;
                return
            }
        });
        return esValido;
    }

    botonGenerarContrato.addEventListener('click', function (event){
        event.preventDefault();
        let todosValidos = true;
        formularios.forEach(form=>{
            if (!validarFormulario(form)){
                todosValidos = false
            }
        });
        if (!todosValidos){
            alert('Por favor, complete todos los formularios');
            return
        }

        const datosGenerales = {}

        formularios.forEach(function(formulario){
            const inputs = formulario.querySelectorAll('input')
            const canvas = formulario.querySelector('.canvas')
            const datosFormulario = {}

            inputs.forEach(function (input) {
                const key = input.placeholder
                ? input.placeholder.toLowerCase().replace(/\s+/g,'_'): input.type;
                datosFormulario[key] = input.value.trim();
            })
            if (canvas){
                datosFormulario.canvas = canvas.toDataURL();
            }
            datosGenerales[formulario.className] = datosFormulario
        });

        const fechaInicio = datosGenerales.fecha?.inicio;
        let fechaFormateada = {dia:null, mes:null, anio:null}

        if(fechaInicio){
            fechaFormateada = formatearFecha(fechaInicio)
        }

         function negrita(texto) {
            return `<strong>${texto}</strong>`;
        }

        const DatosGenerales = document.querySelector('.cuerpoGenerado');

        DatosGenerales.innerHTML = `<h1 class="titulo">CONTRATO DE ARRENDAMIENTO DE BIEN INMUEBLE</h1>
<div class="contrato">

    <p class="cuerpo">Consta por el presente documento el CONTRATO DE ARRENDAMIENTO que
        celebran, de una parte, ${negrita(datosGenerales.arrendador?.nombre)}, identificado con DNI Nº ${negrita(datosGenerales.arrendador?.dni)},
        con domicilio ${negrita(datosGenerales.arrendador?.direccion)}, con Celular Nº ${negrita(datosGenerales.arrendador?.celular)}, en adelante el ARRENDADOR, 
        y de otra parte ${negrita(datosGenerales.arrendatario?.nombre)},
        identificado DNI Nº ${negrita(datosGenerales.arrendatario?.dni)}, con domicilio ${negrita(datosGenerales.arrendatario?.direccion)}, 
        con Celular Nº ${negrita(datosGenerales.arrendatario?.celular)}, en adelante el ARRENDATARIO, 
        de acuerdo con los siguientes términos y condiciones:
    </p>

    <div class="clausulas">
        <h2 class="subtitulo">PRIMERA: ANTECEDENTES</h2>
        <p class="cuerpo">El ARRENDADOR es propietario del / de los bien(es) inmueble(s) que se encuentra en ${negrita(datosGenerales.inmueble?.direccion)}, 
        Distrito de ${negrita(datosGenerales.inmueble?.distrito)}, Provincia de ${negrita(datosGenerales.inmueble?.provincia)}.</p>

        <h2 class="subtitulo">SEGUNDA: OBJETO DEL CONTRATO</h2>
        <p class="cuerpo">2.1 Por el presente contrato, el ARRENDADOR otorga en arrendamiento el /
            los INMUEBLE(S) a favor del ARRENDATARIO, el cual declara conocerlo
            plenamente.<br>
            2.2 Por su parte, el ARRENDATARIO se obliga a pagar la renta en la forma y
            oportunidad pactada en la cláusula Tercera del presente contrato.<br>
            2.3 Las partes declaran que el / los INMUEBLE(S) serán destinados al uso de
            casa-habitación.</p>

        <h2 class="subtitulo">TERCERA: DE LA RENTA</h2>
        <p class="cuerpo">3.1 La renta mensual pactada por el arrendamiento es de S/.${negrita(datosGenerales.fecha?.renta)}.00 Soles, 
            pagaderos en forma adelantada el día ${negrita(fechaFormateada.dia)} de cada mes.<br>
            3.2 Con ocasión de la firma del presente documento, el ARRENDATARIO entrega al
            ARRENDADOR la suma de S/.${negrita(datosGenerales.fecha?.renta * 2)}.00 Soles, en
            calidad de Garantía.
        </p>

        <h2 class="subtitulo">CUARTA: DURACIÓN DEL ARRENDAMIENTO</h2>
        <p class="cuerpo">El plazo de duración del presente contrato de arrendamiento es de ${negrita(datosGenerales.fecha?.duracion)},
            contado a partir de la fecha de suscripción del presente documento. Sin embargo,
            dicho plazo podrá ser renovado por acuerdo entre las partes.
        </p>
    </div>

    <p class="fechaContrato">En señal de conformidad, las partes suscriben el presente documento a los 
        ${negrita(fechaFormateada.dia)} días del mes de ${negrita(fechaFormateada.mes)} del año ${negrita(fechaFormateada.anio)}.</p>

    <div class="firmas">
        <div class="arrendadorF">
            <div class="firmaI">
                <img src="${datosGenerales.arrendador?.canvas}" alt="Firma Arrendador">
            </div>
            <h3>${negrita(datosGenerales.arrendador?.nombre)}</h3>
            <h3> DNI: ${negrita(datosGenerales.arrendador?.dni)}</h3>
        </div>

        <div class="arrendatarioF">
            <div class="firmaI">
                <img src="${datosGenerales.arrendatario?.canvas}" alt="Firma Arrendatario">
            </div>
            <h3>${negrita(datosGenerales.arrendatario?.nombre)}</h3>
           <h3> DNI: ${negrita(datosGenerales.arrendatario?.dni)}</h3>
        </div>
    </div>
    </div>`;


    })
    const botonImprimir = document.getElementById('imprimir')
    botonImprimir.addEventListener ('click', function(){
        const contrato = document.querySelector('.cuerpoGenerado');
        if (!contrato || contrato.innerHTML.trim() ===''){
            alert('Primero debes generar el contrato');
            return;
        }
        const contenidoOriginal = document.body.innerHTML;
        document.body.innerHTML = contrato.outerHTML;
        window.print()
        document.body.innerHTML = contenidoOriginal;
        location.reload();
    })