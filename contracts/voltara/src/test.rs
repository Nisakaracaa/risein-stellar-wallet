#![cfg(test)]
use super::*;
use soroban_sdk::{testutils::Address as _, Env, String, symbol_short};

#[test]
fn test_add_station() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(VoltaraContract, ());
    let client = VoltaraContractClient::new(&env, &contract_id);

    let user = Address::generate(&env);
    let name = String::from_str(&env, "Aachen Central Station");
    let status = symbol_short!("available");

    client.add_station(&user, &name, &49, &status);

    let stations = client.get_stations();
    assert_eq!(stations.len(), 1);
    assert_eq!(stations.get(0).unwrap().name, name);
}

#[test]
fn test_get_points() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(VoltaraContract, ());
    let client = VoltaraContractClient::new(&env, &contract_id);

    let user = Address::generate(&env);
    let name = String::from_str(&env, "Test Station");
    let status = symbol_short!("available");

    client.add_station(&user, &name, &49, &status);

    let points = client.get_points(&user);
    assert_eq!(points, 10);
}

#[test]
fn test_multiple_stations() {
    let env = Env::default();
    env.mock_all_auths();

    let contract_id = env.register(VoltaraContract, ());
    let client = VoltaraContractClient::new(&env, &contract_id);

    let user = Address::generate(&env);
    let status = symbol_short!("available");

    client.add_station(&user, &String::from_str(&env, "Station A"), &49, &status);
    client.add_station(&user, &String::from_str(&env, "Station B"), &55, &status);

    let stations = client.get_stations();
    assert_eq!(stations.len(), 2);

    let points = client.get_points(&user);
    assert_eq!(points, 20);
}
