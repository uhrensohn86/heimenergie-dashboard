# HeimEnergie – English quick start

[Deutsch](../README.md)

HeimEnergie is a local energy monitoring project for Home Assistant. It separates metering hardware from the appliances being measured. No household electricity meter is required for individual device monitoring. The software is in alpha; available release versions may differ from the main branch.

## Dashboard

Use Home Assistant 2026.5 or later for community dashboards. Configure the [integration](https://github.com/uhrensohn86/heimenergie-integration) first, install the Dashboard repository in Marketplace, reload the frontend, then add HeimEnergie under Settings → Dashboards → Add dashboard → Community dashboards. Select the automatic data source.

The dashboard shows live power, appliances, household balance and costs. Household balance requires suitable TermuMeter data; historical charts depend on HA Recorder and statistics. Missing data is not zero. Standing charges are displayed separately from appliance costs.

Create a backup before updating. For support, report version numbers and anonymised reproduction steps via GitHub Issues. Do not share personal meter data or credentials. See [privacy](../PRIVACY.md) and [MIT license](../LICENSE). The detailed documentation is currently in German.
