// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract ProductVerification {
    address public owner;
    
    struct Manufacturer {
        bool isRegistered;
        string name;
        string details;
    }
    
    struct Product {
        bool exists;
        address manufacturer;
        string productName;
        string ipfsHash;
        uint256 registrationTimestamp;
        string batchNumber;
        string productionDate;
    }
    
    // Mapping of manufacturer addresses to their details
    mapping(address => Manufacturer) public manufacturers;
    
    // Mapping of product barcodes to their details
    mapping(string => Product) public products;
    
    // Events
    event ManufacturerRegistered(address indexed manufacturerAddress, string name);
    event ProductRegistered(string barcode, address indexed manufacturer, string ipfsHash);
    event ProductVerified(string barcode, address verifier, bool authentic);
    
    constructor() {
        owner = msg.sender;
    }
    
    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Only the owner can call this function");
        _;
    }
    
    modifier onlyManufacturer() {
        require(manufacturers[msg.sender].isRegistered, "Only registered manufacturers can call this function");
        _;
    }
    
    // Register a new manufacturer
    function registerManufacturer(address manufacturerAddress, string memory name, string memory details) public onlyOwner {
        require(!manufacturers[manufacturerAddress].isRegistered, "Manufacturer already registered");
        
        manufacturers[manufacturerAddress] = Manufacturer({
            isRegistered: true,
            name: name,
            details: details
        });
        
        emit ManufacturerRegistered(manufacturerAddress, name);
    }
    
    // Register a new product
    function registerProduct(
        string memory barcode,
        string memory productName,
        string memory ipfsHash,
        string memory batchNumber,
        string memory productionDate
    ) public onlyManufacturer {
        require(!products[barcode].exists, "Product already registered");
        
        products[barcode] = Product({
            exists: true,
            manufacturer: msg.sender,
            productName: productName,
            ipfsHash: ipfsHash,
            registrationTimestamp: block.timestamp,
            batchNumber: batchNumber,
            productionDate: productionDate
        });
        
        emit ProductRegistered(barcode, msg.sender, ipfsHash);
    }
    
    // Verify a product
    function verifyProduct(string memory barcode) public returns (bool) {
        bool authentic = products[barcode].exists;
        
        emit ProductVerified(barcode, msg.sender, authentic);
        
        return authentic;
    }
    
    // Get product details
    function getProductDetails(string memory barcode) public view returns (
        bool exists,
        address manufacturer,
        string memory productName,
        string memory ipfsHash,
        uint256 registrationTimestamp,
        string memory batchNumber,
        string memory productionDate
    ) {
        Product memory product = products[barcode];
        
        return (
            product.exists,
            product.manufacturer,
            product.productName,
            product.ipfsHash,
            product.registrationTimestamp,
            product.batchNumber,
            product.productionDate
        );
    }
    
    // Get manufacturer details
    function getManufacturerDetails(address manufacturerAddress) public view returns (
        bool isRegistered,
        string memory name,
        string memory details
    ) {
        Manufacturer memory manufacturer = manufacturers[manufacturerAddress];
        
        return (
            manufacturer.isRegistered,
            manufacturer.name,
            manufacturer.details
        );
    }
    
    // Transfer ownership
    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "New owner cannot be the zero address");
        owner = newOwner;
    }
}
