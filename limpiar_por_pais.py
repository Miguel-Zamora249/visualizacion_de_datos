import pandas as pd

# Cargar el archivo original
df = pd.read_csv('datos/Environment_Temperature_change_E_All_Data_NOFLAG.csv', encoding='latin1')

# Filtrar solo datos de 'Temperature change' que NO sean el total 'World'
df_filtrado = df[(df['Element'] == 'Temperature change') & (df['Area'] != 'World')]

# Transformar de formato ancho a largo
df_largo = df_filtrado.melt(
    id_vars=['Area', 'Element'],
    value_vars=[col for col in df.columns if col.startswith('Y')],
    var_name='Year',
    value_name='Value'
)

# Limpiar año y eliminar valores nulos
df_largo['Year'] = df_largo['Year'].str.replace('Y', '').astype(int)
df_largo = df_largo.dropna(subset=['Value'])

# Guardar archivo limpio
df_largo.to_csv('datos/environment_temperature_country_clean.csv', index=False)

print("✅ Archivo por país generado en: datos/environment_temperature_country_clean.csv")