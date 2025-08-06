import pandas as pd
import pycountry_convert as pc

# Carga el dataset limpio por país
df = pd.read_csv('datos/environment_temperature_country_clean.csv')
paises = df['Area'].unique()

# Función para convertir país en continente
def obtener_continente(pais):
    try:
        codigo = pc.country_name_to_country_alpha2(pais, cn_name_format="default")
        continente = pc.country_alpha2_to_continent_code(codigo)
        return {
            "AF": "Africa",
            "AS": "Asia",
            "EU": "Europe",
            "NA": "North America",
            "OC": "Oceania",
            "SA": "South America",
            "AN": "Antarctica"
        }.get(continente, "Unknown")
    except:
        return "Unknown"

# Crea un DataFrame con el mapeo
df_mapa = pd.DataFrame({
    'Country': paises,
    'Continent': [obtener_continente(p) for p in paises]
})

# Guarda el resultado como CSV
df_mapa.to_csv('datos/country_continent_map.csv', index=False)
print("✅ Mapa país-continente generado en: datos/country_continent_map.csv")
